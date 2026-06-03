import { PrismaClient } from "@prisma/client";
import multer from "multer";
import path from "path";
import fs from "fs";

const prisma = new PrismaClient();

// Evidence file upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/dispute-evidence";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `evidence-${uniqueSuffix}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx|txt|png|jpg|jpeg|zip/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error("Only documents and images allowed for evidence"));
  }
};

export const uploadEvidenceFiles = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
  fileFilter,
}).array("evidenceFiles", 5);

// Create a dispute
export const createDispute = async (req, res) => {
  try {
    const userId = req.userId;
    const { orderId, category, description } = req.body;

    if (!orderId || !category || !description) {
      return res.status(400).json({ 
        error: "Order ID, category, and description are required" 
      });
    }

    const validCategories = [
      "QUALITY_ISSUE",
      "DELIVERY_DELAY",
      "SCOPE_DISAGREEMENT",
      "PAYMENT_ISSUE",
      "COMMUNICATION_PROBLEM",
      "OTHER"
    ];

    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: "Invalid dispute category" });
    }

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(orderId) },
      include: { gig: true },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check if user is buyer or freelancer
    const isFreelancer = order.gig && order.gig.userId === userId;
    if (order.buyerId !== userId && !isFreelancer) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if dispute already exists
    const existingDispute = await prisma.dispute.findUnique({
      where: { orderId: parseInt(orderId) },
    });

    if (existingDispute) {
      return res.status(400).json({ error: "Dispute already exists for this order" });
    }

    // Order must not be cancelled or already disputed
    if (order.status === "CANCELLED") {
      return res.status(400).json({ 
        error: "Cannot dispute a cancelled order" 
      });
    }

    // Handle evidence files
    const evidenceFiles = req.files ? req.files.map(file => file.path) : [];

    const dispute = await prisma.dispute.create({
      data: {
        orderId: parseInt(orderId),
        raisedBy: userId,
        category,
        description,
        evidenceFiles,
        status: "OPEN",
      },
    });

    // Update order status
    await prisma.orders.update({
      where: { id: parseInt(orderId) },
      data: { status: "DISPUTED" },
    });

    res.json({
      message: "Dispute created successfully",
      dispute,
    });
  } catch (error) {
    console.error("Create dispute error:", error);
    res.status(500).json({ error: "Failed to create dispute" });
  }
};

// Get disputes for current user (buyer or freelancer)
export const getMyDisputes = async (req, res) => {
  try {
    const userId = req.userId;
    const { status } = req.query;

    let whereClause = {
      raisedBy: userId,
    };

    if (status && ["OPEN", "UNDER_REVIEW", "RESOLVED", "CLOSED"].includes(status)) {
      whereClause.status = status;
    }

    const disputes = await prisma.dispute.findMany({
      where: whereClause,
      include: {
        order: {
          include: {
            buyer: {
              select: {
                id: true,
                fullName: true,
                username: true,
              }
            },
            gig: {
              select: {
                id: true,
                title: true,
                createdBy: {
                  select: {
                    id: true,
                    fullName: true,
                    username: true,
                  }
                }
              }
            }
          }
        },
        raisedBy: {
          select: {
            id: true,
            fullName: true,
            username: true,
          }
        }
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ disputes });
  } catch (error) {
    console.error("Get disputes error:", error);
    res.status(500).json({ error: "Failed to fetch disputes" });
  }
};

// Get single dispute details
export const getDisputeDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const dispute = await prisma.dispute.findUnique({
      where: { id: parseInt(id) },
      include: {
        order: {
          include: {
            buyer: {
              select: {
                id: true,
                fullName: true,
                username: true,
                email: true,
                profileImage: true,
              }
            },
            gig: {
              include: {
                createdBy: {
                  select: {
                    id: true,
                    fullName: true,
                    username: true,
                    email: true,
                    profileImage: true,
                  }
                }
              }
            },
            files: true,
          }
        },
        raisedBy: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
          }
        }
      },
    });

    if (!dispute) {
      return res.status(404).json({ error: "Dispute not found" });
    }

    // Check access
    const isParty = dispute.raisedBy === userId || 
                    dispute.order.buyerId === userId || 
                    (dispute.order.gig && dispute.order.gig.createdBy.id === userId);

    // Get user role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!isParty && user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    res.json({ dispute });
  } catch (error) {
    console.error("Get dispute details error:", error);
    res.status(500).json({ error: "Failed to fetch dispute details" });
  }
};

// Admin: Get all disputes
export const getAllDisputes = async (req, res) => {
  try {
    const userId = req.userId;
    const { status, category } = req.query;

    // Check admin role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Admin access required" });
    }

    let whereClause = {};

    if (status && ["OPEN", "UNDER_REVIEW", "RESOLVED", "CLOSED"].includes(status)) {
      whereClause.status = status;
    }

    if (category) {
      whereClause.category = category;
    }

    const disputes = await prisma.dispute.findMany({
      where: whereClause,
      include: {
        order: {
          include: {
            buyer: {
              select: {
                id: true,
                fullName: true,
                username: true,
              }
            },
            gig: {
              select: {
                id: true,
                title: true,
                createdBy: {
                  select: {
                    id: true,
                    fullName: true,
                    username: true,
                  }
                }
              }
            }
          }
        },
        raisedBy: {
          select: {
            id: true,
            fullName: true,
            username: true,
          }
        }
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ disputes });
  } catch (error) {
    console.error("Get all disputes error:", error);
    res.status(500).json({ error: "Failed to fetch disputes" });
  }
};

// Admin: Resolve dispute
export const resolveDispute = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { resolution } = req.body;

    if (!resolution) {
      return res.status(400).json({ error: "Resolution is required" });
    }

    // Check admin role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const dispute = await prisma.dispute.findUnique({
      where: { id: parseInt(id) },
    });

    if (!dispute) {
      return res.status(404).json({ error: "Dispute not found" });
    }

    if (dispute.status === "RESOLVED" || dispute.status === "CLOSED") {
      return res.status(400).json({ error: "Dispute already resolved/closed" });
    }

    const updated = await prisma.dispute.update({
      where: { id: parseInt(id) },
      data: {
        status: "RESOLVED",
        resolution,
        resolvedBy: userId,
        resolvedAt: new Date(),
      },
    });

    res.json({
      message: "Dispute resolved successfully",
      dispute: updated,
    });
  } catch (error) {
    console.error("Resolve dispute error:", error);
    res.status(500).json({ error: "Failed to resolve dispute" });
  }
};

// Close dispute (user accepts admin resolution)
export const closeDispute = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const dispute = await prisma.dispute.findUnique({
      where: { id: parseInt(id) },
      include: {
        order: true,
      }
    });

    if (!dispute) {
      return res.status(404).json({ error: "Dispute not found" });
    }

    // Only the person who raised dispute can close it
    if (dispute.raisedBy !== userId) {
      return res.status(403).json({ error: "Only dispute raiser can close it" });
    }

    if (dispute.status !== "RESOLVED") {
      return res.status(400).json({ 
        error: "Dispute must be resolved before closing" 
      });
    }

    const updated = await prisma.dispute.update({
      where: { id: parseInt(id) },
      data: { status: "CLOSED" },
    });

    res.json({
      message: "Dispute closed successfully",
      dispute: updated,
    });
  } catch (error) {
    console.error("Close dispute error:", error);
    res.status(500).json({ error: "Failed to close dispute" });
  }
};

// Update dispute status (for admin workflow)
export const updateDisputeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const validStatuses = ["OPEN", "UNDER_REVIEW", "RESOLVED", "CLOSED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    // Check admin role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const updated = await prisma.dispute.update({
      where: { id: parseInt(id) },
      data: { status },
    });

    res.json({
      message: "Dispute status updated successfully",
      dispute: updated,
    });
  } catch (error) {
    console.error("Update dispute status error:", error);
    res.status(500).json({ error: "Failed to update dispute status" });
  }
};

// ============ FREELANCER-SPECIFIC FUNCTIONS ============

// Respond to dispute (freelancer)
export const respondToDispute = async (req, res) => {
  try {
    const { id } = req.params; // dispute id
    const userId = req.userId;
    const { response } = req.body;

    if (!response || response.trim().length === 0) {
      return res.status(400).json({ error: "Response is required" });
    }

    const dispute = await prisma.dispute.findUnique({
      where: { id: parseInt(id) },
      include: {
        order: {
          include: {
            gig: true,
          },
        },
      },
    });

    if (!dispute) {
      return res.status(404).json({ error: "Dispute not found" });
    }

    // Check if user is the freelancer of this order
    if (dispute.order.gig.userId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get uploaded evidence files
    const evidenceFiles = req.files?.map((file) => file.path) || [];

    // Create dispute response
    const disputeResponse = await prisma.disputeResponse.create({
      data: {
        disputeId: parseInt(id),
        respondentId: userId,
        response,
        evidenceFiles,
      },
    });

    // Update dispute status to under review
    await prisma.dispute.update({
      where: { id: parseInt(id) },
      data: {
        status: "UNDER_REVIEW",
      },
    });

    // Create notification for buyer
    await prisma.notification.create({
      data: {
        userId: dispute.order.buyerId,
        type: "DISPUTE_OPENED",
        title: "Freelancer Responded to Dispute",
        message: "The freelancer has responded to your dispute. An admin will review both sides.",
        referenceId: dispute.orderId,
        referenceType: "DISPUTE",
      },
    });

    // Create notification for admin
    const adminId = process.env.ADMIN_USER_ID ? parseInt(process.env.ADMIN_USER_ID) : 1;
    await prisma.notification.create({
      data: {
        userId: adminId,
        type: "DISPUTE_OPENED",
        title: "Dispute Response Received",
        message: `Freelancer has responded to a dispute for Order #${dispute.orderId}.`,
        referenceId: dispute.id,
        referenceType: "DISPUTE",
      },
    });

    return res.status(201).json({
      message: "Response submitted successfully",
      disputeResponse,
    });
  } catch (error) {
    console.error("Error responding to dispute:", error);
    return res.status(500).json({ error: "Failed to submit response" });
  }
};

// Get freelancer disputes
export const getFreelancerDisputes = async (req, res) => {
  try {
    const userId = req.userId;
    const { status } = req.query;

    const whereClause = {
      order: {
        gig: {
          userId,
        },
      },
    };

    if (status) {
      whereClause.status = status;
    }

    const disputes = await prisma.dispute.findMany({
      where: whereClause,
      include: {
        order: {
          include: {
            gig: {
              select: {
                id: true,
                title: true,
              },
            },
            buyer: {
              select: {
                id: true,
                fullName: true,
                username: true,
                profileImage: true,
              },
            },
          },
        },
        raisedBy: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
          },
        },
        responses: {
          include: {
            respondent: {
              select: {
                id: true,
                fullName: true,
                username: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ disputes });
  } catch (error) {
    console.error("Error fetching freelancer disputes:", error);
    return res.status(500).json({ error: "Failed to fetch disputes" });
  }
};

// Get dispute responses
export const getDisputeResponses = async (req, res) => {
  try {
    const { id } = req.params; // dispute id
    const userId = req.userId;

    const dispute = await prisma.dispute.findUnique({
      where: { id: parseInt(id) },
      include: {
        order: {
          include: {
            gig: true,
          },
        },
      },
    });

    if (!dispute) {
      return res.status(404).json({ error: "Dispute not found" });
    }

    // Check access (buyer, freelancer, or admin)
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    const isFreelancer = dispute.order.gig.userId === userId;
    const isBuyer = dispute.buyerId === userId;
    const isAdmin = user.role === "ADMIN";

    if (!isFreelancer && !isBuyer && !isAdmin) {
      return res.status(403).json({ error: "Access denied" });
    }

    const responses = await prisma.disputeResponse.findMany({
      where: { disputeId: parseInt(id) },
      include: {
        respondent: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return res.status(200).json({ responses });
  } catch (error) {
    console.error("Error fetching dispute responses:", error);
    return res.status(500).json({ error: "Failed to fetch responses" });
  }
};
