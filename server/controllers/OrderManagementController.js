import { PrismaClient } from "@prisma/client";
import multer from "multer";
import path from "path";
import fs from "fs";

const prisma = new PrismaClient();

// File upload configuration for order files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/order-files";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `order-${uniqueSuffix}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx|txt|png|jpg|jpeg|zip|psd|ai|fig|sketch/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error("Only documents and images allowed"));
  }
};

export const uploadOrderFiles = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter,
}).array("files", 10);

// File upload configuration for delivery files
const deliveryStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/delivery-files";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `delivery-${uniqueSuffix}-${file.originalname}`);
  },
});

export const uploadDeliveryFiles = multer({
  storage: deliveryStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB for deliverables
  fileFilter,
}).array("files", 10);

// Upload files to order workspace
export const uploadFiles = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const userId = req.userId;
    const { isDeliverable } = req.body;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check access: buyer or freelancer (sellerId)
    if (order.buyerId !== userId && order.gigId) {
      const gig = await prisma.gigs.findUnique({
        where: { id: order.gigId },
      });
      if (!gig || gig.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const filePromises = req.files.map(file =>
      prisma.orderFile.create({
        data: {
          orderId: parseInt(id),
          fileName: file.originalname,
          filePath: file.path,
          fileSize: file.size,
          fileType: file.mimetype,
          uploadedBy: userId,
          isDeliverable: isDeliverable === "true",
        },
      })
    );

    const uploadedFiles = await Promise.all(filePromises);

    res.json({
      message: "Files uploaded successfully",
      files: uploadedFiles,
    });
  } catch (error) {
    console.error("Upload files error:", error);
    res.status(500).json({ error: "Failed to upload files" });
  }
};

// Get all files for an order
export const getOrderFiles = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const userId = req.userId;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check access
    if (order.buyerId !== userId) {
      const gig = await prisma.gigs.findUnique({
        where: { id: order.gigId },
      });
      if (!gig || gig.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    const files = await prisma.orderFile.findMany({
      where: { orderId: parseInt(id) },
      include: {
        uploader: {
          select: {
            id: true,
            fullName: true,
            username: true,
          }
        }
      },
      orderBy: { uploadedAt: "desc" },
    });

    res.json({ files });
  } catch (error) {
    console.error("Get order files error:", error);
    res.status(500).json({ error: "Failed to fetch files" });
  }
};

// Download file
export const downloadFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.userId;

    const file = await prisma.orderFile.findUnique({
      where: { id: parseInt(fileId) },
      include: {
        order: true,
      }
    });

    if (!file) {
      return res.status(404).json({ error: "File not found" });
    }

    // Check access
    if (file.order.buyerId !== userId) {
      const gig = await prisma.gigs.findUnique({
        where: { id: file.order.gigId },
      });
      if (!gig || gig.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({ error: "File not found on server" });
    }

    res.download(file.filePath, file.fileName);
  } catch (error) {
    console.error("Download file error:", error);
    res.status(500).json({ error: "Failed to download file" });
  }
};

// Delete file
export const deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.userId;

    const file = await prisma.orderFile.findUnique({
      where: { id: parseInt(fileId) },
      include: {
        order: true,
      }
    });

    if (!file) {
      return res.status(404).json({ error: "File not found" });
    }

    // Only uploader can delete
    if (file.uploadedBy !== userId) {
      return res.status(403).json({ error: "Only uploader can delete file" });
    }

    // Delete from filesystem
    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    // Delete from database
    await prisma.orderFile.delete({
      where: { id: parseInt(fileId) },
    });

    res.json({ message: "File deleted successfully" });
  } catch (error) {
    console.error("Delete file error:", error);
    res.status(500).json({ error: "Failed to delete file" });
  }
};

// Request revision
export const requestRevision = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const userId = req.userId;
    const { reason, description } = req.body;

    if (!reason || !description) {
      return res.status(400).json({ 
        error: "Reason and description are required" 
      });
    }

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Only buyer can request revision
    if (order.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Order must be delivered
    if (order.status !== "DELIVERED") {
      return res.status(400).json({ 
        error: "Can only request revision for delivered orders" 
      });
    }

    const revision = await prisma.revision.create({
      data: {
        orderId: parseInt(id),
        requestedBy: userId,
        reason,
        description,
        status: "PENDING",
      },
    });

    // Update order status
    await prisma.orders.update({
      where: { id: parseInt(id) },
      data: { status: "REVISION_REQUESTED" },
    });

    res.json({
      message: "Revision requested successfully",
      revision,
    });
  } catch (error) {
    console.error("Request revision error:", error);
    res.status(500).json({ error: "Failed to request revision" });
  }
};

// Get revisions for order
export const getRevisions = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const userId = req.userId;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check access
    if (order.buyerId !== userId) {
      const gig = await prisma.gigs.findUnique({
        where: { id: order.gigId },
      });
      if (!gig || gig.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    const revisions = await prisma.revision.findMany({
      where: { orderId: parseInt(id) },
      include: {
        requester: {
          select: {
            id: true,
            fullName: true,
            username: true,
          }
        }
      },
      orderBy: { requestedAt: "desc" },
    });

    res.json({ revisions });
  } catch (error) {
    console.error("Get revisions error:", error);
    res.status(500).json({ error: "Failed to fetch revisions" });
  }
};

// Accept delivery (mark order complete)
export const acceptDelivery = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const userId = req.userId;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Only buyer can accept
    if (order.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Order must be delivered or revision completed
    if (!["DELIVERED", "REVISION_COMPLETED"].includes(order.status)) {
      return res.status(400).json({ 
        error: "Can only accept delivered orders" 
      });
    }

    const updated = await prisma.orders.update({
      where: { id: parseInt(id) },
      data: { 
        status: "ACCEPTED",
        isCompleted: true,
      },
    });

    res.json({
      message: "Delivery accepted successfully",
      order: updated,
    });
  } catch (error) {
    console.error("Accept delivery error:", error);
    res.status(500).json({ error: "Failed to accept delivery" });
  }
};

// Update order status (for freelancer)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const userId = req.userId;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Only freelancer can update
    const gig = await prisma.gigs.findUnique({
      where: { id: order.gigId },
    });

    if (!gig || gig.userId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const validStatuses = ["IN_PROGRESS", "DELIVERED", "REVISION_COMPLETED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const updated = await prisma.orders.update({
      where: { id: parseInt(id) },
      data: { status },
    });

    res.json({
      message: "Order status updated successfully",
      order: updated,
    });
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({ error: "Failed to update order status" });
  }
};

// Get order details with all relations
export const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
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
                profileImage: true,
              }
            }
          }
        },
        files: {
          include: {
            uploader: {
              select: {
                id: true,
                fullName: true,
                username: true,
              }
            }
          }
        },
        revisions: {
          include: {
            requester: {
              select: {
                id: true,
                fullName: true,
                username: true,
              }
            }
          }
        },
        dispute: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check access
    const isFreelancer = order.gig && order.gig.createdBy.id === userId;
    if (order.buyerId !== userId && !isFreelancer) {
      return res.status(403).json({ error: "Access denied" });
    }

    res.json({ order });
  } catch (error) {
    console.error("Get order details error:", error);
    res.status(500).json({ error: "Failed to fetch order details" });
  }
};

// ============ FREELANCER-SPECIFIC FUNCTIONS ============

// Accept order (freelancer)
export const acceptOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
      include: {
        gig: true,
        buyer: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check if user is the freelancer
    if (order.gig.userId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (order.status !== "PENDING") {
      return res.status(400).json({ error: "Order cannot be accepted at this stage" });
    }

    const updatedOrder = await prisma.orders.update({
      where: { id: parseInt(id) },
      data: {
        status: "IN_PROGRESS",
        freelancerId: userId,
        acceptedAt: new Date(),
      },
    });

    // Create notification for buyer
    await prisma.notification.create({
      data: {
        userId: order.buyerId,
        type: "ORDER_RECEIVED",
        title: "Order Accepted",
        message: `Your order for "${order.gig.title}" has been accepted by the freelancer.`,
        referenceId: order.id,
        referenceType: "ORDER",
      },
    });

    return res.status(200).json({
      message: "Order accepted successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Error accepting order:", error);
    return res.status(500).json({ error: "Failed to accept order" });
  }
};

// Reject order (freelancer)
export const rejectOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { reason } = req.body;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
      include: {
        gig: true,
        buyer: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check if user is the freelancer
    if (order.gig.userId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (order.status !== "PENDING") {
      return res.status(400).json({ error: "Order cannot be rejected at this stage" });
    }

    const updatedOrder = await prisma.orders.update({
      where: { id: parseInt(id) },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancellationReason: reason || "Rejected by freelancer",
      },
    });

    // Create notification for buyer
    await prisma.notification.create({
      data: {
        userId: order.buyerId,
        type: "ORDER_RECEIVED",
        title: "Order Rejected",
        message: `Your order for "${order.gig.title}" was rejected. Reason: ${reason || "Not specified"}`,
        referenceId: order.id,
        referenceType: "ORDER",
      },
    });

    return res.status(200).json({
      message: "Order rejected successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Error rejecting order:", error);
    return res.status(500).json({ error: "Failed to reject order" });
  }
};

// Upload delivery (versioned submission)
export const uploadDelivery = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const userId = req.userId;
    const { notes, isRevision, revisionId } = req.body;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
      include: {
        gig: true,
        deliveries: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check if user is the freelancer
    if (order.gig.userId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (!["IN_PROGRESS", "REVISION_REQUESTED"].includes(order.status)) {
      return res.status(400).json({ error: "Cannot upload delivery at this stage" });
    }

    // Get uploaded file paths
    const filePaths = req.files?.map((file) => file.path) || [];

    if (filePaths.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    // Calculate version number
    const version = order.deliveries.length + 1;

    // Create delivery record
    const delivery = await prisma.delivery.create({
      data: {
        orderId: parseInt(id),
        freelancerId: userId,
        version,
        files: filePaths,
        notes: notes || null,
        isRevision: isRevision === "true" || isRevision === true,
        revisionId: revisionId ? parseInt(revisionId) : null,
      },
    });

    // Update order status
    const updatedOrder = await prisma.orders.update({
      where: { id: parseInt(id) },
      data: {
        status: "DELIVERED",
        deliveredAt: new Date(),
      },
    });

    // If this was a revision response, update revision status
    if (revisionId) {
      await prisma.revision.update({
        where: { id: parseInt(revisionId) },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });
    }

    // Create notification for buyer
    await prisma.notification.create({
      data: {
        userId: order.buyerId,
        type: "ORDER_RECEIVED",
        title: isRevision ? "Revision Delivered" : "Order Delivered",
        message: isRevision
          ? `The freelancer has delivered the revision for your order.`
          : `Your order has been delivered. Please review and accept or request revisions.`,
        referenceId: order.id,
        referenceType: "ORDER",
      },
    });

    return res.status(201).json({
      message: "Delivery uploaded successfully",
      delivery,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Error uploading delivery:", error);
    return res.status(500).json({ error: "Failed to upload delivery" });
  }
};

// Respond to revision request
export const respondToRevision = async (req, res) => {
  try {
    const { id } = req.params; // revision id
    const userId = req.userId;
    const { response } = req.body;

    const revision = await prisma.revision.findUnique({
      where: { id: parseInt(id) },
      include: {
        order: {
          include: {
            gig: true,
          },
        },
      },
    });

    if (!revision) {
      return res.status(404).json({ error: "Revision request not found" });
    }

    // Check if user is the freelancer
    if (revision.order.gig.userId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Update revision status
    const updatedRevision = await prisma.revision.update({
      where: { id: parseInt(id) },
      data: {
        status: "IN_PROGRESS",
      },
    });

    // Create notification for buyer
    await prisma.notification.create({
      data: {
        userId: revision.order.buyerId,
        type: "REVISION_REQUESTED",
        title: "Revision Acknowledged",
        message: `The freelancer has acknowledged your revision request and is working on it.`,
        referenceId: revision.orderId,
        referenceType: "ORDER",
      },
    });

    return res.status(200).json({
      message: "Revision acknowledged successfully",
      revision: updatedRevision,
    });
  } catch (error) {
    console.error("Error responding to revision:", error);
    return res.status(500).json({ error: "Failed to respond to revision" });
  }
};

// Get freelancer orders
export const getFreelancerOrders = async (req, res) => {
  try {
    const userId = req.userId;
    const { status } = req.query;

    const whereClause = {
      gig: {
        userId,
      },
    };

    if (status) {
      whereClause.status = status;
    }

    const orders = await prisma.orders.findMany({
      where: whereClause,
      include: {
        buyer: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
            email: true,
          },
        },
        gig: {
          select: {
            id: true,
            title: true,
            price: true,
            images: true,
          },
        },
        deliveries: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        revisions: {
          where: { status: "PENDING" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ orders });
  } catch (error) {
    console.error("Error fetching freelancer orders:", error);
    return res.status(500).json({ error: "Failed to fetch orders" });
  }
};

// Get delivery files for an order
export const getDeliveryFiles = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const userId = req.userId;

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(id) },
      include: {
        gig: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check access
    const isFreelancer = order.gig.userId === userId;
    if (order.buyerId !== userId && !isFreelancer) {
      return res.status(403).json({ error: "Access denied" });
    }

    const deliveries = await prisma.delivery.findMany({
      where: { orderId: parseInt(id) },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ deliveries });
  } catch (error) {
    console.error("Error fetching delivery files:", error);
    return res.status(500).json({ error: "Failed to fetch delivery files" });
  }
};
