import { PrismaClient } from "@prisma/client";
import multer from "multer";
import path from "path";
import fs from "fs";

const prisma = new PrismaClient();

// Configure multer for portfolio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = "uploads/portfolio/";
    
    if (file.fieldname === "images") {
      uploadPath += "images/";
    } else if (file.fieldname === "videos") {
      uploadPath += "videos/";
    } else if (file.fieldname === "files") {
      uploadPath += "files/";
    }

    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

export const uploadPortfolioFiles = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB per file
  },
  fileFilter: (req, file, cb) => {
    const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
    const allowedVideoTypes = /mp4|avi|mov|wmv|flv/;
    const allowedFileTypes = /pdf|doc|docx|xls|xlsx|ppt|pptx|txt/;

    const ext = path.extname(file.originalname).toLowerCase();
    const mimetype = file.mimetype;

    if (file.fieldname === "images") {
      if (allowedImageTypes.test(ext) && /image/.test(mimetype)) {
        return cb(null, true);
      }
    } else if (file.fieldname === "videos") {
      if (allowedVideoTypes.test(ext) && /video/.test(mimetype)) {
        return cb(null, true);
      }
    } else if (file.fieldname === "files") {
      if (allowedFileTypes.test(ext)) {
        return cb(null, true);
      }
    }

    cb(new Error(`Invalid file type for ${file.fieldname}`));
  },
}).fields([
  { name: "images", maxCount: 5 },
  { name: "videos", maxCount: 2 },
  { name: "files", maxCount: 3 },
]);

// Create portfolio item
export const createPortfolioItem = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      title,
      description,
      category,
      tags,
      projectUrl,
      clientName,
      completionDate,
    } = req.body;

    // Check if user is a freelancer
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (user.role !== "FREELANCER") {
      if (user.role === "BUYER") {
        await prisma.user.update({
          where: { id: userId },
          data: { role: "FREELANCER" },
        });
      } else {
        return res.status(403).json({ error: "Only freelancers can create portfolio items" });
      }
    }

    // Process uploaded files
    const images = req.files?.images?.map((file) => file.path) || [];
    const videos = req.files?.videos?.map((file) => file.path) || [];
    const files = req.files?.files?.map((file) => file.path) || [];

    // Parse tags if it's a JSON string
    let parsedTags = tags;
    if (typeof tags === "string") {
      try {
        parsedTags = JSON.parse(tags);
      } catch (e) {
        parsedTags = tags.split(",").map((t) => t.trim());
      }
    }

    const portfolioItem = await prisma.portfolioItem.create({
      data: {
        freelancerId: userId,
        title,
        description,
        category,
        tags: parsedTags || [],
        images,
        videos,
        files,
        projectUrl: projectUrl || null,
        clientName: clientName || null,
        completionDate: completionDate ? new Date(completionDate) : null,
        verificationStatus: "PENDING",
      },
    });

    // Update portfolio completion
    const portfolioCount = await prisma.portfolioItem.count({
      where: { freelancerId: userId },
    });

    if (portfolioCount >= 1) {
      const profile = await prisma.freelancerProfile.findUnique({
        where: { userId },
      });

      if (profile) {
        let completionPercentage = profile.portfolioCompletionPercentage;
        if (!profile.portfolioCompletionPercentage || profile.portfolioCompletionPercentage < 100) {
          // Recalculate
          completionPercentage = 0;
          if (profile.title) completionPercentage += 20;
          if (profile.bio && profile.bio.length > 50) completionPercentage += 20;
          if (profile.skills && profile.skills.length >= 3) completionPercentage += 20;
          if (profile.languages && profile.languages.length > 0) completionPercentage += 10;
          if (profile.hourlyRate) completionPercentage += 10;
          if (portfolioCount >= 1) completionPercentage += 20;

          await prisma.freelancerProfile.update({
            where: { userId },
            data: {
              isPortfolioComplete: completionPercentage >= 80,
              portfolioCompletionPercentage: completionPercentage,
            },
          });
        }
      }
    }

    // Create notification for admin to review
    try {
      const admin = await prisma.user.findFirst({
        where: { role: "ADMIN" },
      });
      
      if (admin) {
        await prisma.notification.create({
          data: {
            userId: admin.id,
            type: "PORTFOLIO_VERIFIED",
            title: "New Portfolio Item to Review",
            message: `${user.fullName || user.username} submitted a new portfolio item: ${title}`,
            referenceId: portfolioItem.id,
            referenceType: "PORTFOLIO_ITEM",
          },
        });
      } else {
        console.warn("No ADMIN user found in database to notify of new portfolio item review.");
      }
    } catch (notifError) {
      console.error("Error creating admin notification for portfolio item:", notifError);
    }

    return res.status(201).json({
      message: "Portfolio item created successfully",
      portfolioItem,
    });
  } catch (error) {
    console.error("Error creating portfolio item:", error);
    return res.status(500).json({ error: "Failed to create portfolio item" });
  }
};

// Get my portfolio
export const getMyPortfolio = async (req, res) => {
  try {
    const userId = req.userId;

    const portfolioItems = await prisma.portfolioItem.findMany({
      where: { freelancerId: userId },
      orderBy: { createdAt: "desc" },
    });

    const stats = {
      total: portfolioItems.length,
      verified: portfolioItems.filter((item) => item.verificationStatus === "VERIFIED").length,
      pending: portfolioItems.filter((item) => item.verificationStatus === "PENDING").length,
      rejected: portfolioItems.filter((item) => item.verificationStatus === "REJECTED").length,
    };

    return res.status(200).json({
      portfolioItems,
      stats,
    });
  } catch (error) {
    console.error("Error fetching portfolio:", error);
    return res.status(500).json({ error: "Failed to fetch portfolio" });
  }
};

// Get portfolio item details
export const getPortfolioItem = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const portfolioItem = await prisma.portfolioItem.findUnique({
      where: { id: parseInt(id) },
      include: {
        freelancer: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
          },
        },
      },
    });

    if (!portfolioItem) {
      return res.status(404).json({ error: "Portfolio item not found" });
    }

    // Check if user has permission to view (owner or admin or public if verified)
    if (
      portfolioItem.freelancerId !== userId &&
      portfolioItem.verificationStatus !== "VERIFIED"
    ) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user.role !== "ADMIN") {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    return res.status(200).json({ portfolioItem });
  } catch (error) {
    console.error("Error fetching portfolio item:", error);
    return res.status(500).json({ error: "Failed to fetch portfolio item" });
  }
};

// Update portfolio item
export const updatePortfolioItem = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const {
      title,
      description,
      category,
      tags,
      projectUrl,
      clientName,
      completionDate,
      existingImages,
      existingVideos,
      existingFiles,
    } = req.body;

    const portfolioItem = await prisma.portfolioItem.findUnique({
      where: { id: parseInt(id) },
    });

    if (!portfolioItem) {
      return res.status(404).json({ error: "Portfolio item not found" });
    }

    if (portfolioItem.freelancerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Parse existing files from request
    let images = [];
    let videos = [];
    let files = [];

    // Start with existing files that weren't deleted
    if (existingImages) {
      try {
        images = typeof existingImages === 'string' ? JSON.parse(existingImages) : existingImages;
      } catch (e) {
        images = [];
      }
    }

    if (existingVideos) {
      try {
        videos = typeof existingVideos === 'string' ? JSON.parse(existingVideos) : existingVideos;
      } catch (e) {
        videos = [];
      }
    }

    if (existingFiles) {
      try {
        files = typeof existingFiles === 'string' ? JSON.parse(existingFiles) : existingFiles;
      } catch (e) {
        files = [];
      }
    }

    // Delete removed files from disk
    const removedImages = portfolioItem.images.filter(img => !images.includes(img));
    const removedVideos = portfolioItem.videos.filter(vid => !videos.includes(vid));
    const removedFiles = portfolioItem.files.filter(file => !files.includes(file));

    [...removedImages, ...removedVideos, ...removedFiles].forEach(filePath => {
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`Deleted file: ${filePath}`);
        }
      } catch (err) {
        console.error(`Error deleting file ${filePath}:`, err);
      }
    });

    // Add newly uploaded files
    if (req.files?.images) {
      images = [...images, ...req.files.images.map((file) => file.path)];
    }
    if (req.files?.videos) {
      videos = [...videos, ...req.files.videos.map((file) => file.path)];
    }
    if (req.files?.files) {
      files = [...files, ...req.files.files.map((file) => file.path)];
    }

    // Parse tags if it's a JSON string
    let parsedTags = tags;
    if (typeof tags === "string") {
      try {
        parsedTags = JSON.parse(tags);
      } catch (e) {
        parsedTags = tags.split(",").map((t) => t.trim());
      }
    }

    const updatedItem = await prisma.portfolioItem.update({
      where: { id: parseInt(id) },
      data: {
        title,
        description,
        category,
        tags: parsedTags || portfolioItem.tags,
        images,
        videos,
        files,
        projectUrl: projectUrl || portfolioItem.projectUrl,
        clientName: clientName || portfolioItem.clientName,
        completionDate: completionDate ? new Date(completionDate) : portfolioItem.completionDate,
        verificationStatus: "PENDING", // Reset to pending after edit
      },
    });

    return res.status(200).json({
      message: "Portfolio item updated successfully",
      portfolioItem: updatedItem,
    });
  } catch (error) {
    console.error("Error updating portfolio item:", error);
    return res.status(500).json({ error: "Failed to update portfolio item" });
  }
};

// Delete portfolio item
export const deletePortfolioItem = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const portfolioItem = await prisma.portfolioItem.findUnique({
      where: { id: parseInt(id) },
    });

    if (!portfolioItem) {
      return res.status(404).json({ error: "Portfolio item not found" });
    }

    if (portfolioItem.freelancerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Delete associated files
    const allFiles = [
      ...portfolioItem.images,
      ...portfolioItem.videos,
      ...portfolioItem.files,
    ];

    allFiles.forEach((filePath) => {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    await prisma.portfolioItem.delete({
      where: { id: parseInt(id) },
    });

    return res.status(200).json({ message: "Portfolio item deleted successfully" });
  } catch (error) {
    console.error("Error deleting portfolio item:", error);
    return res.status(500).json({ error: "Failed to delete portfolio item" });
  }
};

// Verify portfolio (admin only)
export const verifyPortfolio = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Admin access required" });
    }

    if (!["VERIFIED", "REJECTED"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const portfolioItem = await prisma.portfolioItem.update({
      where: { id: parseInt(id) },
      data: {
        verificationStatus: status,
        verifiedAt: status === "VERIFIED" ? new Date() : null,
        rejectionReason: status === "REJECTED" ? rejectionReason : null,
      },
      include: {
        freelancer: true,
      },
    });

    // Create notification for freelancer
    await prisma.notification.create({
      data: {
        userId: portfolioItem.freelancerId,
        type: status === "VERIFIED" ? "PORTFOLIO_VERIFIED" : "PORTFOLIO_REJECTED",
        title:
          status === "VERIFIED"
            ? "Portfolio Item Verified"
            : "Portfolio Item Rejected",
        message:
          status === "VERIFIED"
            ? `Your portfolio item "${portfolioItem.title}" has been verified and is now public.`
            : `Your portfolio item "${portfolioItem.title}" was rejected. Reason: ${rejectionReason}`,
        referenceId: portfolioItem.id,
        referenceType: "PORTFOLIO_ITEM",
      },
    });

    return res.status(200).json({
      message: `Portfolio item ${status.toLowerCase()} successfully`,
      portfolioItem,
    });
  } catch (error) {
    console.error("Error verifying portfolio:", error);
    return res.status(500).json({ error: "Failed to verify portfolio" });
  }
};

// Get all portfolio items for admin review
export const getAllPortfolioItems = async (req, res) => {
  try {
    const { status } = req.query;

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const whereClause = {};
    if (status && ["PENDING", "VERIFIED", "REJECTED"].includes(status)) {
      whereClause.verificationStatus = status;
    }

    const portfolioItems = await prisma.portfolioItem.findMany({
      where: whereClause,
      include: {
        freelancer: {
          select: {
            id: true,
            fullName: true,
            username: true,
            email: true,
            profileImage: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ portfolioItems });
  } catch (error) {
    console.error("Error fetching portfolio items:", error);
    return res.status(500).json({ error: "Failed to fetch portfolio items" });
  }
};
