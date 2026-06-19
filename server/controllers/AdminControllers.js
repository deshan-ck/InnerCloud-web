import { PrismaClient } from "@prisma/client";
import { genSalt, hash } from "bcryptjs";
import {
  logAuditEvent,
  AuditEvents,
  getClientInfo,
  getAllAuditLogs,
} from "../utils/auditLogger.js";
import {
  sendAccountSuspendedEmail,
  sendAccountReactivatedEmail,
} from "../utils/emailService.js";

const prisma = new PrismaClient();

/**
 * Get all users (Admin only)
 */
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, pageSize = 20, role, status, search } = req.query;

    const where = {};

    if (role) {
      where.role = role;
    }

    if (status) {
      where.accountStatus = status;
    }

    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { username: { contains: search, mode: "insensitive" } },
        { fullName: { contains: search, mode: "insensitive" } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          username: true,
          fullName: true,
          role: true,
          accountStatus: true,
          isEmailVerified: true,
          isOrganization: true,
          organizationName: true,
          createdAt: true,
          profileImage: true,
          failedLoginAttempts: true,
          lastFailedLogin: true,
          suspendedAt: true,
          suspensionReason: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (parseInt(page) - 1) * parseInt(pageSize),
        take: parseInt(pageSize),
      }),
      prisma.user.count({ where }),
    ]);

    return res.status(200).json({
      users,
      pagination: {
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(total / parseInt(pageSize)),
      },
    });
  } catch (error) {
    console.error("Get all users error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Get user by ID (Admin only)
 */
export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      include: {
        gigs: {
          select: {
            id: true,
            title: true,
            price: true,
            createdAt: true,
          },
        },
        orders: {
          select: {
            id: true,
            price: true,
            isCompleted: true,
            createdAt: true,
          },
        },
        auditLogs: {
          take: 10,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    return res.status(200).json({ user: userWithoutPassword });
  } catch (error) {
    console.error("Get user by ID error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Suspend user account (Admin only)
 */
export const suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!reason) {
      return res.status(400).json({ error: "Suspension reason is required" });
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.role === "ADMIN") {
      return res.status(403).json({ error: "Cannot suspend admin users" });
    }

    if (user.accountStatus === "SUSPENDED") {
      return res.status(400).json({ error: "User is already suspended" });
    }

    await prisma.user.update({
      where: { id: parseInt(userId) },
      data: {
        accountStatus: "SUSPENDED",
        suspendedAt: new Date(),
        suspendedBy: req.userId,
        suspensionReason: reason,
      },
    });

    // Send suspension email
    await sendAccountSuspendedEmail(
      user.email,
      user.fullName || user.email,
      reason
    );

    // Log audit event
    await logAuditEvent({
      eventType: AuditEvents.ACCOUNT_SUSPENDED,
      userId: parseInt(userId),
      ipAddress,
      userAgent,
      details: `Account suspended by admin. Reason: ${reason}`,
      performedBy: req.userId,
    });

    return res.status(200).json({
      message: "User account suspended successfully",
    });
  } catch (error) {
    console.error("Suspend user error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Reactivate user account (Admin only)
 */
export const reactivateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { ipAddress, userAgent } = getClientInfo(req);

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.accountStatus !== "SUSPENDED") {
      return res.status(400).json({ error: "User is not suspended" });
    }

    await prisma.user.update({
      where: { id: parseInt(userId) },
      data: {
        accountStatus: "ACTIVE",
        suspendedAt: null,
        suspendedBy: null,
        suspensionReason: null,
        failedLoginAttempts: 0,
        accountLockedUntil: null,
      },
    });

    // Send reactivation email
    await sendAccountReactivatedEmail(user.email, user.fullName || user.email);

    // Log audit event
    await logAuditEvent({
      eventType: AuditEvents.ACCOUNT_REACTIVATED,
      userId: parseInt(userId),
      ipAddress,
      userAgent,
      details: "Account reactivated by admin",
      performedBy: req.userId,
    });

    return res.status(200).json({
      message: "User account reactivated successfully",
    });
  } catch (error) {
    console.error("Reactivate user error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Create admin account (Super Admin only - requires existing admin)
 */
export const createAdmin = async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const salt = await genSalt();
    const hashedPassword = await hash(password, salt);

    const admin = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName: fullName || "Admin",
        role: "ADMIN",
        isEmailVerified: true,
        accountStatus: "ACTIVE",
        isProfileInfoSet: true,
      },
    });

    // Log audit event
    await logAuditEvent({
      eventType: AuditEvents.ADMIN_ACTION,
      userId: admin.id,
      ipAddress,
      userAgent,
      details: `Admin account created by admin ${req.userId}`,
      performedBy: req.userId,
    });

    return res.status(201).json({
      message: "Admin account created successfully",
      admin: {
        id: admin.id,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Create admin error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Change user role (Admin only)
 */
export const changeUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { newRole } = req.body;
    const { ipAddress, userAgent } = getClientInfo(req);

    if (!["BUYER", "FREELANCER", "ADMIN"].includes(newRole)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.role === newRole) {
      return res.status(400).json({ error: "User already has this role" });
    }

    await prisma.user.update({
      where: { id: parseInt(userId) },
      data: { role: newRole },
    });

    // Log audit event
    await logAuditEvent({
      eventType: AuditEvents.ROLE_CHANGED,
      userId: parseInt(userId),
      ipAddress,
      userAgent,
      details: `Role changed from ${user.role} to ${newRole} by admin`,
      performedBy: req.userId,
    });

    return res.status(200).json({
      message: "User role changed successfully",
    });
  } catch (error) {
    console.error("Change user role error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Get dashboard statistics (Admin only)
 */
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalBuyers,
      totalFreelancers,
      totalAdmins,
      recentRegistrations,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { accountStatus: "ACTIVE" } }),
      prisma.user.count({ where: { accountStatus: "SUSPENDED" } }),
      prisma.user.count({ where: { role: "BUYER" } }),
      prisma.user.count({ where: { role: "FREELANCER" } }),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
          },
        },
      }),
    ]);

    return res.status(200).json({
      stats: {
        totalUsers,
        activeUsers,
        suspendedUsers,
        totalBuyers,
        totalFreelancers,
        totalAdmins,
        recentRegistrations,
      },
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Get audit logs (Admin only)
 */
export const getAuditLogs = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 50,
      userId,
      eventType,
      dateFrom,
      dateTo,
    } = req.query;

    const filters = {};
    if (userId) filters.userId = parseInt(userId);
    if (eventType) filters.eventType = eventType;
    if (dateFrom) filters.dateFrom = dateFrom;
    if (dateTo) filters.dateTo = dateTo;

    const result = await getAllAuditLogs(
      filters,
      parseInt(page),
      parseInt(pageSize)
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get audit logs error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Get all orders (Admin only)
 */
export const getAllOrders = async (req, res) => {
  try {
    const { page = 1, pageSize = 20, status, search } = req.query;

    const where = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      const searchInt = parseInt(search);
      where.OR = [
        { gig: { title: { contains: search, mode: "insensitive" } } },
        { buyer: { fullName: { contains: search, mode: "insensitive" } } },
        { buyer: { username: { contains: search, mode: "insensitive" } } },
        { gig: { createdBy: { fullName: { contains: search, mode: "insensitive" } } } },
        { gig: { createdBy: { username: { contains: search, mode: "insensitive" } } } },
        ...(!isNaN(searchInt) ? [{ id: searchInt }] : []),
      ];
    }

    const [orders, total, totalCount, activeCount, successfulCount, unsuccessfulCount, totalVolumeResult] = await Promise.all([
      prisma.orders.findMany({
        where,
        include: {
          buyer: {
            select: {
              id: true,
              email: true,
              username: true,
              fullName: true,
              profileImage: true,
            },
          },
          gig: {
            include: {
              createdBy: {
                select: {
                  id: true,
                  email: true,
                  username: true,
                  fullName: true,
                  profileImage: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (parseInt(page) - 1) * parseInt(pageSize),
        take: parseInt(pageSize),
      }),
      prisma.orders.count({ where }),
      prisma.orders.count(),
      prisma.orders.count({
        where: {
          status: {
            in: ["PENDING", "IN_PROGRESS", "DELIVERED", "REVISION_REQUESTED", "DISPUTED"],
          },
        },
      }),
      prisma.orders.count({ where: { status: "ACCEPTED" } }),
      prisma.orders.count({ where: { status: "CANCELLED" } }),
      prisma.orders.aggregate({
        _sum: {
          price: true,
        },
      }),
    ]);

    return res.status(200).json({
      orders,
      pagination: {
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(total / parseInt(pageSize)),
      },
      stats: {
        totalOrders: totalCount,
        activeOrders: activeCount,
        successfulOrders: successfulCount,
        unsuccessfulOrders: unsuccessfulCount,
        totalVolume: totalVolumeResult._sum.price || 0,
      },
    });
  } catch (error) {
    console.error("Get all orders admin error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Get platform earnings statistics (Admin only)
 */
export const getEarningsStats = async (req, res) => {
  try {
    const COMMISSION_RATE = 0.20; // 20% Platform Fee

    const successfulAggregation = await prisma.orders.aggregate({
      where: { status: "ACCEPTED" },
      _sum: { price: true },
    });

    const pendingAggregation = await prisma.orders.aggregate({
      where: {
        status: {
          in: ["PENDING", "IN_PROGRESS", "DELIVERED", "REVISION_REQUESTED", "DISPUTED"],
        },
      },
      _sum: { price: true },
    });

    const cancelledAggregation = await prisma.orders.aggregate({
      where: { status: "CANCELLED" },
      _sum: { price: true },
    });

    const totalVolume = successfulAggregation._sum.price || 0;
    const pendingVolume = pendingAggregation._sum.price || 0;
    const cancelledVolume = cancelledAggregation._sum.price || 0;

    const totalEarnings = totalVolume * COMMISSION_RATE;
    const pendingEarnings = pendingVolume * COMMISSION_RATE;
    const lostEarnings = cancelledVolume * COMMISSION_RATE;

    const completedOrders = await prisma.orders.findMany({
      where: { status: "ACCEPTED" },
      select: {
        price: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const monthlyBreakdownMap = {};
    completedOrders.forEach((order) => {
      const date = new Date(order.createdAt);
      const year = date.getFullYear();
      const month = date.getMonth();
      const key = `${year}-${String(month + 1).padStart(2, "0")}`;
      
      if (!monthlyBreakdownMap[key]) {
        monthlyBreakdownMap[key] = {
          month: key,
          volume: 0,
          earnings: 0,
          ordersCount: 0,
        };
      }
      monthlyBreakdownMap[key].volume += order.price;
      monthlyBreakdownMap[key].earnings += order.price * COMMISSION_RATE;
      monthlyBreakdownMap[key].ordersCount += 1;
    });

    const monthlyBreakdown = Object.values(monthlyBreakdownMap).sort((a, b) => b.month.localeCompare(a.month));

    const recentCompletedOrders = await prisma.orders.findMany({
      where: { status: "ACCEPTED" },
      include: {
        buyer: {
          select: {
            fullName: true,
            username: true,
          },
        },
        gig: {
          select: {
            title: true,
            createdBy: {
              select: {
                fullName: true,
                username: true,
              },
            },
          },
        },
      },
      orderBy: { acceptedAt: "desc" },
      take: 10,
    });

    return res.status(200).json({
      stats: {
        totalVolume,
        totalEarnings,
        pendingVolume,
        pendingEarnings,
        lostEarnings,
      },
      monthlyBreakdown,
      recentCompletedOrders,
    });
  } catch (error) {
    console.error("Get earnings stats error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Get pending seller verifications (Admin only)
 */
export const getPendingVerifications = async (req, res) => {
  try {
    const pendingVerifications = await prisma.freelancerProfile.findMany({
      where: {
        verificationStatus: "PENDING",
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            username: true,
            fullName: true,
            profileImage: true,
            description: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        updatedAt: "asc",
      },
    });

    return res.status(200).json({ pendingVerifications });
  } catch (error) {
    console.error("Get pending verifications error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 * Resolve seller verification (Admin only)
 */
export const resolveVerification = async (req, res) => {
  try {
    const { userId } = req.params;
    const { action, reason } = req.body;

    const targetUserId = parseInt(userId);
    if (isNaN(targetUserId)) {
      return res.status(400).json({ error: "Invalid User ID" });
    }

    if (!["VERIFY", "REJECT"].includes(action)) {
      return res.status(400).json({ error: "Invalid action. Must be VERIFY or REJECT." });
    }

    if (action === "REJECT" && (!reason || reason.trim() === "")) {
      return res.status(400).json({ error: "Rejection reason is required when rejecting verification." });
    }

    const profile = await prisma.freelancerProfile.findUnique({
      where: { userId: targetUserId },
      include: { user: true },
    });

    if (!profile) {
      return res.status(404).json({ error: "Freelancer profile not found." });
    }

    let updatedStatus;
    let rejectionReasonValue = null;

    if (action === "VERIFY") {
      updatedStatus = "VERIFIED";
    } else {
      updatedStatus = "REJECTED";
      rejectionReasonValue = reason;
    }

    // Update profile
    const updatedProfile = await prisma.freelancerProfile.update({
      where: { userId: targetUserId },
      data: {
        verificationStatus: updatedStatus,
        rejectionReason: rejectionReasonValue,
      },
    });

    // Create Notification for the freelancer
    const notificationTitle = action === "VERIFY" ? "Seller Account Verified" : "Verification Request Rejected";
    const notificationMessage = action === "VERIFY"
      ? "Congratulations! Your seller profile and identity documents have been verified. You can now list gigs and apply to buyer requests."
      : `Your verification request was rejected. Reason: ${reason}`;

    await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: action === "VERIFY" ? "PORTFOLIO_VERIFIED" : "PORTFOLIO_REJECTED",
        title: notificationTitle,
        message: notificationMessage,
        referenceId: targetUserId,
        referenceType: "SELLER_VERIFICATION",
      },
    });

    return res.status(200).json({
      message: `Seller verification resolved to ${updatedStatus} successfully.`,
      profile: updatedProfile,
    });
  } catch (error) {
    console.error("Resolve verification error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

