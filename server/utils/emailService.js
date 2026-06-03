import nodemailer from "nodemailer";
import crypto from "crypto";

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: process.env.EMAIL_SERVICE || "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD, // App password for Gmail
    },
  });
};

// Generate secure random token
export const generateToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Generate 6-digit OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Email Templates
const emailTemplates = {
  verification: (verificationLink, userName) => ({
    subject: "Verify Your InnerCloud Account",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #F97316 0%, #EA580C 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #F97316; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .button:hover { background: #EA580C; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to InnerCloud!</h1>
          </div>
          <div class="content">
            <p>Hello ${userName || "there"},</p>
            <p>Thank you for registering with InnerCloud. To complete your registration, please verify your email address by clicking the button below:</p>
            <div style="text-align: center;">
              <a href="${verificationLink}" class="button">Verify Email Address</a>
            </div>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #666;">${verificationLink}</p>
            <p>This link will expire in 24 hours.</p>
            <p>If you didn't create an account with InnerCloud, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 InnerCloud. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  otp: (otpCode, userName) => ({
    subject: "Your InnerCloud Verification Code",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #F97316 0%, #EA580C 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-box { background: white; border: 2px dashed #F97316; padding: 20px; text-align: center; margin: 20px 0; border-radius: 10px; }
          .otp-code { font-size: 32px; font-weight: bold; color: #F97316; letter-spacing: 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Verification Code</h1>
          </div>
          <div class="content">
            <p>Hello ${userName || "there"},</p>
            <p>Your InnerCloud verification code is:</p>
            <div class="otp-box">
              <div class="otp-code">${otpCode}</div>
            </div>
            <p>This code will expire in 15 minutes.</p>
            <p>If you didn't request this code, please ignore this email or contact support if you're concerned about your account security.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 InnerCloud. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  passwordReset: (resetLink, userName) => ({
    subject: "Reset Your InnerCloud Password",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #F97316 0%, #EA580C 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #F97316; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Hello ${userName || "there"},</p>
            <p>We received a request to reset your InnerCloud password. Click the button below to create a new password:</p>
            <div style="text-align: center;">
              <a href="${resetLink}" class="button">Reset Password</a>
            </div>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #666;">${resetLink}</p>
            <div class="warning">
              <strong>⚠️ Security Notice:</strong> This link will expire in 1 hour. If you didn't request a password reset, please ignore this email or contact support immediately.
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2026 InnerCloud. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  accountSuspended: (userName, reason) => ({
    subject: "Your InnerCloud Account Has Been Suspended",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .reason-box { background: #fff; border-left: 4px solid #dc3545; padding: 15px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Account Suspended</h1>
          </div>
          <div class="content">
            <p>Hello ${userName || "there"},</p>
            <p>Your InnerCloud account has been temporarily suspended.</p>
            <div class="reason-box">
              <strong>Reason:</strong> ${reason || "Violation of terms of service"}
            </div>
            <p>If you believe this is a mistake or would like to appeal this decision, please contact our support team at support@innercloud.com.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 InnerCloud. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  accountReactivated: (userName) => ({
    subject: "Your InnerCloud Account Has Been Reactivated",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 30px; background: #28a745; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome Back!</h1>
          </div>
          <div class="content">
            <p>Hello ${userName || "there"},</p>
            <p>Good news! Your InnerCloud account has been reactivated. You can now access all features and continue using our platform.</p>
            <div style="text-align: center;">
              <a href="${process.env.ORIGIN || "http://localhost:3000"}/login" class="button">Login Now</a>
            </div>
            <p>Thank you for your patience and understanding.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 InnerCloud. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),
};

// Send Email Function
export const sendEmail = async (to, templateName, templateData) => {
  try {
    const transporter = createTransporter();
    const template = emailTemplates[templateName];

    if (!template) {
      throw new Error(`Email template '${templateName}' not found`);
    }

    const { subject, html } = template(...Object.values(templateData));

    const mailOptions = {
      from: `"InnerCloud" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email sending failed:", error);
    return { success: false, error: error.message };
  }
};

// Specific email sending functions
export const sendVerificationEmail = async (to, verificationLink, userName) => {
  return await sendEmail(to, "verification", { verificationLink, userName });
};

export const sendOTPEmail = async (to, otpCode, userName) => {
  return await sendEmail(to, "otp", { otpCode, userName });
};

export const sendPasswordResetEmail = async (to, resetLink, userName) => {
  return await sendEmail(to, "passwordReset", { resetLink, userName });
};

export const sendAccountSuspendedEmail = async (to, userName, reason) => {
  return await sendEmail(to, "accountSuspended", { userName, reason });
};

export const sendAccountReactivatedEmail = async (to, userName) => {
  return await sendEmail(to, "accountReactivated", { userName });
};
