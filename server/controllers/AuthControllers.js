import { Prisma, PrismaClient } from "@prisma/client";
import { genSalt, hash, compare } from "bcryptjs";
import jwt from "jsonwebtoken";
import { renameSync } from "fs";
import {
  generateToken,
  generateOTP,
  sendVerificationEmail,
  sendOTPEmail,
  sendPasswordResetEmail,
} from "../utils/emailService.js";
import {
  logAuditEvent,
  AuditEvents,
  getClientInfo,
} from "../utils/auditLogger.js";

const prisma = new PrismaClient();

const generatePassword = async (password) => {
  const salt = await genSalt();
  return await hash(password, salt);
};

const maxAge = 3 * 24 * 60 * 60;
const createToken = (email, userId, role) => {
  return jwt.sign({ email, userId, role }, process.env.JWT_KEY, {
    expiresIn: maxAge,
  });
};

// Password strength validation
const validatePassword = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (password.length < minLength) {
    return { valid: false, message: "Password must be at least 8 characters long" };
  }
  if (!hasUpperCase) {
    return { valid: false, message: "Password must contain at least one uppercase letter" };
  }
  if (!hasLowerCase) {
    return { valid: false, message: "Password must contain at least one lowercase letter" };
  }
  if (!hasNumbers) {
    return { valid: false, message: "Password must contain at least one number" };
  }
  if (!hasSpecialChar) {
    return { valid: false, message: "Password must contain at least one special character" };
  }

  return { valid: true };
};

// Enhanced Signup with role selection
export const signup = async (req, res, next) => {
  try {
    const { email, password, role, isOrganization, organizationName, firstName, lastName, phone } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: "Email and Password Required" });
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({ error: passwordValidation.message });
    }

    // Validate role
    const validRoles = ["BUYER", "FREELANCER"];
    const userRole = role && validRoles.includes(role) ? role : "BUYER";

    // If organization, require organization name
    if (isOrganization && !organizationName) {
      return res.status(400).json({ error: "Organization name is required for organization accounts" });
    }

    // Generate verification token
    const verificationToken = generateToken();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = await prisma.user.create({
      data: {
        email,
        password: await generatePassword(password),
        role: userRole,
        firstName,
        lastName,
        fullName: firstName && lastName ? `${firstName} ${lastName}` : null,
        phone,
        isOrganization: isOrganization || false,
        organizationName: isOrganization ? organizationName : null,
        emailVerificationToken: verificationToken,
        emailVerificationExpires: verificationExpires,
        accountStatus: "PENDING_VERIFICATION",
      },
    });

    // Send verification email
    const verificationLink = `${process.env.ORIGIN}/verify-email?token=${verificationToken}`;
    await sendVerificationEmail(user.email, verificationLink, user.fullName || user.email);

    // Log audit event
    await logAuditEvent({
      eventType: AuditEvents.USER_REGISTERED,
      userId: user.id,
      ipAddress,
      userAgent,
      details: `User registered with role: ${userRole}${isOrganization ? " (Organization)" : ""}`,
    });

    return res.status(201).json({
      message: "Registration successful. Please check your email to verify your account.",
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isOrganization: user.isOrganization,
      },
    });
  } catch (err) {
    console.log(err);
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") {
        return res.status(400).json({ error: "Email Already Registered" });
      }
    }
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Enhanced Login with account status checks
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!email || !password) {
      return res.status(400).json({ error: "Email and Password Required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        freelancerProfile: true,
      },
    });

    if (!user) {
      await logAuditEvent({
        eventType: AuditEvents.USER_LOGIN_FAILED,
        userId: 0, // User doesn't exist
        ipAddress,
        userAgent,
        details: `Login attempt for non-existent email: ${email}`,
      });
      return res.status(404).json({ error: "User not found" });
    }

    // Check if account is locked
    if (user.accountLockedUntil && user.accountLockedUntil > new Date()) {
      return res.status(403).json({
        error: "Account is temporarily locked due to multiple failed login attempts. Please try again later.",
      });
    }

    // Check if account is suspended
    if (user.accountStatus === "SUSPENDED") {
      await logAuditEvent({
        eventType: AuditEvents.USER_LOGIN_FAILED,
        userId: user.id,
        ipAddress,
        userAgent,
        details: "Login attempt on suspended account",
      });
      return res.status(403).json({
        error: "Your account has been suspended. Please contact support.",
      });
    }

    // Verify password
    const auth = await compare(password, user.password);

    if (!auth) {
      // Increment failed login attempts
      const failedAttempts = user.failedLoginAttempts + 1;
      const maxAttempts = 5;
      const lockDuration = 30 * 60 * 1000; // 30 minutes

      let updateData = {
        failedLoginAttempts: failedAttempts,
        lastFailedLogin: new Date(),
      };

      // Lock account if too many failed attempts
      if (failedAttempts >= maxAttempts) {
        updateData.accountLockedUntil = new Date(Date.now() + lockDuration);
        await logAuditEvent({
          eventType: AuditEvents.ACCOUNT_LOCKED,
          userId: user.id,
          ipAddress,
          userAgent,
          details: `Account locked after ${maxAttempts} failed login attempts`,
        });
      }

      await prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });

      await logAuditEvent({
        eventType: AuditEvents.USER_LOGIN_FAILED,
        userId: user.id,
        ipAddress,
        userAgent,
        details: `Failed login attempt ${failedAttempts}/${maxAttempts}`,
      });

      if (failedAttempts >= maxAttempts) {
        return res.status(403).json({
          error: "Account locked due to multiple failed login attempts. Please try again in 30 minutes.",
        });
      }

      return res.status(400).json({
        error: "Invalid Password",
        remainingAttempts: maxAttempts - failedAttempts,
      });
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      return res.status(403).json({
        error: "Please verify your email address before logging in.",
        requiresVerification: true,
      });
    }

    // Reset failed login attempts on successful login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lastFailedLogin: null,
        accountLockedUntil: null,
        accountStatus: "ACTIVE",
      },
    });

    // Log successful login
    await logAuditEvent({
      eventType: AuditEvents.USER_LOGIN_SUCCESS,
      userId: user.id,
      ipAddress,
      userAgent,
      details: "User logged in successfully",
    });

    const token = createToken(email, user.id, user.role);
    
    // Set JWT as httpOnly cookie
    res.cookie("jwt", token, {
      httpOnly: false, // Changed to false so client can read for debugging
      secure: false, // Changed to false for localhost
      sameSite: "lax",
      maxAge: maxAge * 1000, // Convert to milliseconds
      path: "/",
    });

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        phone: user.phone,
        isProfileSet: user.isProfileInfoSet,
        isOrganization: user.isOrganization,
        verificationStatus: user.freelancerProfile?.verificationStatus || "UNVERIFIED",
        rejectionReason: user.freelancerProfile?.rejectionReason || null,
      },
      message: "Login successful",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Email Verification
export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!token) {
      return res.status(400).json({ error: "Verification token is required" });
    }

    const user = await prisma.user.findFirst({
      where: {
        emailVerificationToken: token,
        emailVerificationExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired verification token" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpires: null,
        accountStatus: "ACTIVE",
      },
    });

    await logAuditEvent({
      eventType: AuditEvents.EMAIL_VERIFIED,
      userId: user.id,
      ipAddress,
      userAgent,
      details: "Email verified successfully",
    });

    return res.status(200).json({
      message: "Email verified successfully. You can now log in.",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Resend Verification Email
export const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ error: "Email is already verified" });
    }

    const verificationToken = generateToken();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerificationToken: verificationToken,
        emailVerificationExpires: verificationExpires,
      },
    });

    const verificationLink = `${process.env.ORIGIN}/verify-email?token=${verificationToken}`;
    await sendVerificationEmail(user.email, verificationLink, user.fullName || user.email);

    return res.status(200).json({
      message: "Verification email sent successfully",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Send OTP
export const sendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode,
        otpExpires,
      },
    });

    await sendOTPEmail(user.email, otpCode, user.fullName || user.email);

    await logAuditEvent({
      eventType: AuditEvents.OTP_SENT,
      userId: user.id,
      ipAddress,
      userAgent,
      details: "OTP sent for verification",
    });

    return res.status(200).json({
      message: "OTP sent successfully to your email",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Verify OTP
export const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const user = await prisma.user.findFirst({
      where: {
        email,
        otpCode: otp,
        otpExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        otpCode: null,
        otpExpires: null,
        accountStatus: "ACTIVE",
      },
    });

    await logAuditEvent({
      eventType: AuditEvents.OTP_VERIFIED,
      userId: user.id,
      ipAddress,
      userAgent,
      details: "OTP verified successfully",
    });

    return res.status(200).json({
      message: "OTP verified successfully",
      jwt: createToken(user.email, user.id, user.role),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Forgot Password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists
      return res.status(200).json({
        message: "If an account exists with this email, you will receive a password reset link",
      });
    }

    const resetToken = generateToken();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpires: resetExpires,
      },
    });

    const resetLink = `${process.env.ORIGIN}/reset-password?token=${resetToken}`;
    await sendPasswordResetEmail(user.email, resetLink, user.fullName || user.email);

    await logAuditEvent({
      eventType: AuditEvents.PASSWORD_RESET_REQUESTED,
      userId: user.id,
      ipAddress,
      userAgent,
      details: "Password reset requested",
    });

    return res.status(200).json({
      message: "If an account exists with this email, you will receive a password reset link",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Verify Reset Token
export const verifyResetToken = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: "Reset token is required" });
    }

    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    return res.status(200).json({
      valid: true,
      message: "Token is valid",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Reset Password
export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!token || !newPassword) {
      return res.status(400).json({ error: "Token and new password are required" });
    }

    // Validate password strength
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      return res.status(400).json({ error: passwordValidation.message });
    }

    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: await generatePassword(newPassword),
        resetPasswordToken: null,
        resetPasswordExpires: null,
        failedLoginAttempts: 0,
        accountLockedUntil: null,
      },
    });

    await logAuditEvent({
      eventType: AuditEvents.PASSWORD_RESET_COMPLETED,
      userId: user.id,
      ipAddress,
      userAgent,
      details: "Password reset successfully",
    });

    return res.status(200).json({
      message: "Password reset successfully. You can now log in with your new password.",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Logout
export const logout = async (req, res, next) => {
  try {
    const { ipAddress, userAgent } = getClientInfo(req);

    if (req.userId) {
      await logAuditEvent({
        eventType: AuditEvents.USER_LOGOUT,
        userId: req.userId,
        ipAddress,
        userAgent,
        details: "User logged out",
      });
    }

    res.clearCookie("jwt");
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Get User Info (Enhanced)
export const getUserInfo = async (req, res, next) => {
  try {
    if (req?.userId) {
      const user = await prisma.user.findUnique({
        where: {
          id: req.userId,
        },
        include: {
          freelancerProfile: true,
        },
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.status(200).json({
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          image: user.profileImage,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          fullName: user.fullName,
          description: user.description,
          isProfileSet: user.isProfileInfoSet,
          isEmailVerified: user.isEmailVerified,
          accountStatus: user.accountStatus,
          isOrganization: user.isOrganization,
          organizationName: user.organizationName,
          phone: user.phone,
          country: user.country,
          city: user.city,
          timezone: user.timezone,
          organizationWebsite: user.organizationWebsite,
          industry: user.industry,
          companySize: user.companySize,
          verificationStatus: user.freelancerProfile?.verificationStatus || "UNVERIFIED",
          rejectionReason: user.freelancerProfile?.rejectionReason || null,
          createdAt: user.createdAt,
        },
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Set User Info (Enhanced)
export const setUserInfo = async (req, res, next) => {
  try {
    if (req?.userId) {
      const { 
        userName, 
        firstName,
        lastName,
        fullName, 
        description, 
        organizationDetails,
        phone,
        country,
        city,
        timezone,
        organizationWebsite,
        industry,
        companySize
      } = req.body;
      const { ipAddress, userAgent } = getClientInfo(req);

      if (!userName || !fullName) {
        return res.status(400).json({
          error: "Username and Full Name are required",
        });
      }

      const userNameValid = await prisma.user.findUnique({
        where: { username: userName },
      });

      if (userNameValid && userNameValid.id !== req.userId) {
        return res.status(400).json({ userNameError: true });
      }

      const user = await prisma.user.findUnique({
        where: { id: req.userId },
      });

      const updateData = {
        username: userName,
        firstName,
        lastName,
        fullName,
        description: description || null,
        isProfileInfoSet: true,
      };

      // Add optional fields if provided
      if (phone) updateData.phone = phone;
      if (country) updateData.country = country;
      if (city) updateData.city = city;
      if (timezone) updateData.timezone = timezone;

      // If organization, update organization details
      if (user.isOrganization) {
        if (organizationDetails) updateData.organizationDetails = organizationDetails;
        if (organizationWebsite) updateData.organizationWebsite = organizationWebsite;
        if (industry) updateData.industry = industry;
        if (companySize) updateData.companySize = companySize;
      }

      await prisma.user.update({
        where: { id: req.userId },
        data: updateData,
      });

      await logAuditEvent({
        eventType: AuditEvents.PROFILE_UPDATED,
        userId: req.userId,
        ipAddress,
        userAgent,
        details: "User profile updated",
      });

      return res.status(200).json({ message: "Profile data updated successfully" });
    }
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") {
        return res.status(400).json({ userNameError: true });
      }
    }
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Set User Image
export const setUserImage = async (req, res, next) => {
  try {
    if (req.file) {
      if (req?.userId) {
        const date = Date.now();
        let fileName = "uploads/profiles/" + date + req.file.originalname;
        renameSync(req.file.path, fileName);

        await prisma.user.update({
          where: { id: req.userId },
          data: { profileImage: fileName },
        });

        return res.status(200).json({ img: fileName });
      }
      return res.status(400).json({ error: "Cookie Error" });
    }
    return res.status(400).json({ error: "Image not included" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Get Public User Profile (e.g. for sellers to view buyer profile)
export const getPublicUserProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        email: true,
        role: true,
        profileImage: true,
        username: true,
        fullName: true,
        description: true,
        createdAt: true,
        isOrganization: true,
        organizationName: true,
        organizationWebsite: true,
        industry: true,
        companySize: true,
        country: true,
        city: true,
        timezone: true,
        _count: {
          select: {
            jobRequests: true,
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error("Get public user profile error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
