import { PrismaClient } from "@prisma/client";
import { recalculateFreelancerStats } from "./FreelancerController.js";

const prisma = new PrismaClient();

// Submit review after order completion
export const submitReview = async (req, res) => {
  try {
    const userId = req.userId;
    const { gigId, orderId, rating, reviewText, privateFeedback } = req.body;

    if (!gigId || !orderId || !rating) {
      return res.status(400).json({ 
        error: "Gig ID, Order ID, and rating are required" 
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ 
        error: "Rating must be between 1 and 5" 
      });
    }

    // Verify order exists and is completed
    const order = await prisma.orders.findUnique({
      where: { id: parseInt(orderId) },
      include: { gig: true },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Only buyer can review
    if (order.buyerId !== userId) {
      return res.status(403).json({ error: "Only buyer can submit review" });
    }

    // Order must be accepted/completed
    if (order.status !== "ACCEPTED" || !order.isCompleted) {
      return res.status(400).json({ 
        error: "Can only review completed orders" 
      });
    }

    // Check if review already exists
    const existingReview = await prisma.reviews.findFirst({
      where: {
        gigId: parseInt(gigId),
        reviewerId: userId,
        orderId: parseInt(orderId),
      },
    });

    if (existingReview) {
      return res.status(400).json({ 
        error: "You have already reviewed this order" 
      });
    }

    // Create review
    const review = await prisma.reviews.create({
      data: {
        gigId: parseInt(gigId),
        reviewerId: userId,
        orderId: parseInt(orderId),
        rating: parseFloat(rating),
        reviewText: reviewText || "",
        privateFeedback: privateFeedback || null,
      },
    });

    // Update freelancer profile stats
    if (order.gig?.userId) {
      await recalculateFreelancerStats(order.gig.userId);
    }

    res.json({
      message: "Review submitted successfully",
      review,
    });
  } catch (error) {
    console.error("Submit review error:", error);
    res.status(500).json({ error: "Failed to submit review" });
  }
};

// Get all reviews for a gig
export const getGigReviews = async (req, res) => {
  try {
    const { gigId } = req.params;

    const reviews = await prisma.reviews.findMany({
      where: { gigId: parseInt(gigId) },
      include: {
        reviewer: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
          }
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    res.json({ 
      reviews,
      totalReviews: reviews.length,
      averageRating: avgRating.toFixed(1),
    });
  } catch (error) {
    console.error("Get gig reviews error:", error);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
};

// Get reviews given by current user (buyer)
export const getMyReviews = async (req, res) => {
  try {
    const userId = req.userId;

    const reviews = await prisma.reviews.findMany({
      where: { reviewerId: userId },
      include: {
        gig: {
          select: {
            id: true,
            title: true,
            images: true,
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
        order: {
          select: {
            id: true,
            createdAt: true,
          }
        }
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ reviews });
  } catch (error) {
    console.error("Get my reviews error:", error);
    res.status(500).json({ error: "Failed to fetch your reviews" });
  }
};

// Get reviews received by freelancer
export const getFreelancerReviews = async (req, res) => {
  try {
    const { freelancerId } = req.params;

    // Get all gigs by freelancer
    const gigs = await prisma.gigs.findMany({
      where: { userId: parseInt(freelancerId) },
      select: { id: true },
    });

    const gigIds = gigs.map(g => g.id);

    const reviews = await prisma.reviews.findMany({
      where: {
        gigId: { in: gigIds },
      },
      include: {
        reviewer: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
          }
        },
        gig: {
          select: {
            id: true,
            title: true,
          }
        }
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    // Rating distribution
    const ratingDistribution = {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length,
    };

    res.json({ 
      reviews,
      totalReviews: reviews.length,
      averageRating: avgRating.toFixed(1),
      ratingDistribution,
    });
  } catch (error) {
    console.error("Get freelancer reviews error:", error);
    res.status(500).json({ error: "Failed to fetch freelancer reviews" });
  }
};

// Update review (buyer can edit their review within 30 days)
export const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { rating, reviewText } = req.body;

    const review = await prisma.reviews.findUnique({
      where: { id: parseInt(id) },
      include: { gig: true },
    });

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    if (review.reviewerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if within 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    if (review.createdAt < thirtyDaysAgo) {
      return res.status(400).json({ 
        error: "Reviews can only be edited within 30 days" 
      });
    }

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ 
        error: "Rating must be between 1 and 5" 
      });
    }

    const updated = await prisma.reviews.update({
      where: { id: parseInt(id) },
      data: {
        ...(rating && { rating: parseFloat(rating) }),
        ...(reviewText !== undefined && { reviewText }),
      },
    });

    // Update freelancer profile stats
    if (review.gig?.userId) {
      await recalculateFreelancerStats(review.gig.userId);
    }

    res.json({
      message: "Review updated successfully",
      review: updated,
    });
  } catch (error) {
    console.error("Update review error:", error);
    res.status(500).json({ error: "Failed to update review" });
  }
};

// Delete review (buyer can delete within 7 days)
export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const review = await prisma.reviews.findUnique({
      where: { id: parseInt(id) },
      include: { gig: true },
    });

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    if (review.reviewerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if within 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    if (review.createdAt < sevenDaysAgo) {
      return res.status(400).json({ 
        error: "Reviews can only be deleted within 7 days" 
      });
    }

    await prisma.reviews.delete({
      where: { id: parseInt(id) },
    });

    // Update freelancer profile stats
    if (review.gig?.userId) {
      await recalculateFreelancerStats(review.gig.userId);
    }

    res.json({ message: "Review deleted successfully" });
  } catch (error) {
    console.error("Delete review error:", error);
    res.status(500).json({ error: "Failed to delete review" });
  }
};
