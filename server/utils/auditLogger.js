import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Audit event types
export const AuditEvents = {
  USER_REGISTERED: "USER_REGISTERED",
  USER_LOGIN_SUCCESS: "USER_LOGIN_SUCCESS",
  USER_LOGIN_FAILED: "USER_LOGIN_FAILED",
  USER_LOGOUT: "USER_LOGOUT",
  EMAIL_VERIFIED: "EMAIL_VERIFIED",
  PASSWORD_RESET_REQUESTED: "PASSWORD_RESET_REQUESTED",
  PASSWORD_RESET_COMPLETED: "PASSWORD_RESET_COMPLETED",
  PASSWORD_CHANGED: "PASSWORD_CHANGED",
  PROFILE_UPDATED: "PROFILE_UPDATED",
  ACCOUNT_SUSPENDED: "ACCOUNT_SUSPENDED",
  ACCOUNT_REACTIVATED: "ACCOUNT_REACTIVATED",
  ROLE_CHANGED: "ROLE_CHANGED",
  ADMIN_ACTION: "ADMIN_ACTION",
  OTP_SENT: "OTP_SENT",
  OTP_VERIFIED: "OTP_VERIFIED",
  ACCOUNT_LOCKED: "ACCOUNT_LOCKED",
};

/**
 * Log an audit event
 * @param {string} eventType - Type of event from AuditEvents
 * @param {number} userId - User ID who performed or is affected by the action
 * @param {string} ipAddress - IP address of the request
 * @param {string} userAgent - User agent string from request
 * @param {string} details - Additional details about the event
 * @param {number} performedBy - User ID who performed the action (for admin actions)
 */
export const logAuditEvent = async ({
  eventType,
  userId,
  ipAddress = null,
  userAgent = null,
  details = null,
  performedBy = null,
}) => {
  try {
    const auditLog = await prisma.auditLog.create({
      data: {
        eventType,
        userId,
        ipAddress,
        userAgent,
        details,
        performedBy,
      },
    });

    console.log(`[AUDIT] ${eventType} - User: ${userId}`);
    return auditLog;
  } catch (error) {
    console.error("Failed to create audit log:", error);
    // Don't throw error - audit logging failure shouldn't break the main flow
    return null;
  }
};

/**
 * Get audit logs for a specific user
 * @param {number} userId - User ID to get logs for
 * @param {number} limit - Maximum number of logs to return
 */
export const getUserAuditLogs = async (userId, limit = 50) => {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        performedByUser: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
      },
    });

    return logs;
  } catch (error) {
    console.error("Failed to fetch audit logs:", error);
    return [];
  }
};

/**
 * Get all audit logs (admin only)
 * @param {Object} filters - Filters for the query
 * @param {number} page - Page number for pagination
 * @param {number} pageSize - Number of items per page
 */
export const getAllAuditLogs = async (
  filters = {},
  page = 1,
  pageSize = 50
) => {
  try {
    const where = {};

    if (filters.userId) {
      where.userId = filters.userId;
    }

    if (filters.eventType) {
      where.eventType = filters.eventType;
    }

    if (filters.dateFrom || filters.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) {
        where.createdAt.gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        where.createdAt.lte = new Date(filters.dateTo);
      }
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
              role: true,
            },
          },
          performedByUser: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  } catch (error) {
    console.error("Failed to fetch audit logs:", error);
    return {
      logs: [],
      pagination: { total: 0, page: 1, pageSize, totalPages: 0 },
    };
  }
};

/**
 * Extract client info from request
 */
export const getClientInfo = (req) => {
  const ipAddress =
    req.headers["x-forwarded-for"] ||
    req.headers["x-real-ip"] ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    req.ip;

  const userAgent = req.headers["user-agent"] || "Unknown";

  return {
    ipAddress: Array.isArray(ipAddress)
      ? ipAddress[0]
      : ipAddress?.split(",")[0] || "Unknown",
    userAgent: userAgent.substring(0, 255), // Limit length
  };
};
