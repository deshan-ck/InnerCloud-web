import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Update freelancer profile (create if doesn't exist)
export const updateFreelancerProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      title,
      bio,
      skills,
      languages,
      hourlyRate,
      availability,
      notificationsEnabled,
      emailNotifications,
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
        return res.status(403).json({ error: "Only freelancers can update this profile" });
      }
    }

    // Upsert freelancer profile
    const profile = await prisma.freelancerProfile.upsert({
      where: { userId },
      update: {
        title,
        bio,
        skills: skills || [],
        languages: languages || [],
        hourlyRate: hourlyRate ? parseInt(hourlyRate) : null,
        availability: availability || "AVAILABLE",
        notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : true,
        emailNotifications: emailNotifications !== undefined ? emailNotifications : true,
      },
      create: {
        userId,
        title,
        bio,
        skills: skills || [],
        languages: languages || [],
        hourlyRate: hourlyRate ? parseInt(hourlyRate) : null,
        availability: availability || "AVAILABLE",
        notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : true,
        emailNotifications: emailNotifications !== undefined ? emailNotifications : true,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true,
            username: true,
          },
        },
      },
    });

    // Calculate portfolio completion
    const portfolioCount = await prisma.portfolioItem.count({
      where: { freelancerId: userId },
    });

    let completionPercentage = 0;
    if (title) completionPercentage += 20;
    if (bio && bio.length > 50) completionPercentage += 20;
    if (skills && skills.length >= 3) completionPercentage += 20;
    if (languages && languages.length > 0) completionPercentage += 10;
    if (hourlyRate) completionPercentage += 10;
    if (portfolioCount >= 1) completionPercentage += 20;

    // Update completion status
    await prisma.freelancerProfile.update({
      where: { userId },
      data: {
        isPortfolioComplete: completionPercentage >= 80,
        portfolioCompletionPercentage: completionPercentage,
      },
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      profile: {
        ...profile,
        isPortfolioComplete: completionPercentage >= 80,
        portfolioCompletionPercentage: completionPercentage,
      },
    });
  } catch (error) {
    console.error("Error updating freelancer profile:", error);
    return res.status(500).json({ error: "Failed to update profile" });
  }
};

// Get freelancer profile (public view)
export const getFreelancerProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const profile = await prisma.freelancerProfile.findUnique({
      where: { userId: parseInt(userId) },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
            description: true,
            createdAt: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({ error: "Freelancer profile not found" });
    }

    // Get portfolio items
    const portfolioItems = await prisma.portfolioItem.findMany({
      where: {
        freelancerId: parseInt(userId),
        verificationStatus: "VERIFIED",
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    });

    // Get reviews
    const reviews = await prisma.reviews.findMany({
      where: {
        gig: {
          userId: parseInt(userId),
        },
      },
      include: {
        reviewer: {
          select: {
            fullName: true,
            profileImage: true,
          },
        },
        gig: {
          select: {
            title: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    // Calculate review distribution
    const reviewDistribution = {
      5: reviews.filter((r) => r.rating === 5).length,
      4: reviews.filter((r) => r.rating === 4).length,
      3: reviews.filter((r) => r.rating === 3).length,
      2: reviews.filter((r) => r.rating === 2).length,
      1: reviews.filter((r) => r.rating === 1).length,
    };

    // Get gigs
    const gigs = await prisma.gigs.findMany({
      where: { userId: parseInt(userId) },
      take: 4,
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      profile,
      portfolioItems,
      reviews,
      reviewDistribution,
      gigs,
      stats: {
        totalOrders: profile.totalOrders,
        completedOrders: profile.completedOrders,
        averageRating: profile.averageRating,
        responseTime: profile.responseTime,
        completionRate: profile.totalOrders > 0
          ? ((profile.completedOrders / profile.totalOrders) * 100).toFixed(2)
          : 0,
      },
    });
  } catch (error) {
    console.error("Error fetching freelancer profile:", error);
    return res.status(500).json({ error: "Failed to fetch profile" });
  }
};

// Get my freelancer profile (authenticated)
export const getMyFreelancerProfile = async (req, res) => {
  try {
    const userId = req.userId;

    let profile = await prisma.freelancerProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            username: true,
            profileImage: true,
            description: true,
            createdAt: true,
          },
        },
      },
    });

    // Create profile if doesn't exist
    if (!profile) {
      profile = await prisma.freelancerProfile.create({
        data: {
          userId,
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              username: true,
              profileImage: true,
              description: true,
              createdAt: true,
            },
          },
        },
      });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    console.error("Error fetching my freelancer profile:", error);
    return res.status(500).json({ error: "Failed to fetch profile" });
  }
};

// Update availability
export const updateAvailability = async (req, res) => {
  try {
    const userId = req.userId;
    const { availability } = req.body;

    if (!["AVAILABLE", "BUSY", "NOT_AVAILABLE"].includes(availability)) {
      return res.status(400).json({ error: "Invalid availability status" });
    }

    const profile = await prisma.freelancerProfile.upsert({
      where: { userId },
      update: { availability },
      create: {
        userId,
        availability,
      },
    });

    return res.status(200).json({
      message: "Availability updated successfully",
      availability: profile.availability,
    });
  } catch (error) {
    console.error("Error updating availability:", error);
    return res.status(500).json({ error: "Failed to update availability" });
  }
};

// Get freelancer stats
export const getFreelancerStats = async (req, res) => {
  try {
    const userId = req.userId;

    // Get profile
    const profile = await prisma.freelancerProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    // Get active orders
    const activeOrders = await prisma.orders.count({
      where: {
        freelancerId: userId,
        status: {
          in: ["PENDING", "IN_PROGRESS", "REVISION_REQUESTED"],
        },
      },
    });

    // Get completed this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const completedThisMonth = await prisma.orders.count({
      where: {
        freelancerId: userId,
        status: "COMPLETED",
        acceptedAt: {
          gte: startOfMonth,
        },
      },
    });

    // Get earnings this month
    const ordersThisMonth = await prisma.orders.findMany({
      where: {
        freelancerId: userId,
        status: "COMPLETED",
        acceptedAt: {
          gte: startOfMonth,
        },
      },
      select: {
        price: true,
      },
    });

    const earningsThisMonth = ordersThisMonth.reduce((sum, order) => sum + order.price, 0);

    // Get recent reviews
    const recentReviews = await prisma.reviews.count({
      where: {
        gig: {
          userId,
        },
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        },
      },
    });

    // Get portfolio items count
    const portfolioItemsCount = await prisma.portfolioItem.count({
      where: { freelancerId: userId },
    });

    const verifiedPortfolioCount = await prisma.portfolioItem.count({
      where: {
        freelancerId: userId,
        verificationStatus: "VERIFIED",
      },
    });

    // Get unread notifications
    const unreadNotifications = await prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return res.status(200).json({
      stats: {
        totalEarnings: profile.totalEarnings,
        totalOrders: profile.totalOrders,
        completedOrders: profile.completedOrders,
        averageRating: profile.averageRating,
        responseTime: profile.responseTime,
        activeOrders,
        completedThisMonth,
        earningsThisMonth,
        recentReviews,
        portfolioItemsCount,
        verifiedPortfolioCount,
        unreadNotifications,
        completionRate: profile.totalOrders > 0
          ? ((profile.completedOrders / profile.totalOrders) * 100).toFixed(2)
          : 0,
        isPortfolioComplete: profile.isPortfolioComplete,
        portfolioCompletionPercentage: profile.portfolioCompletionPercentage,
      },
    });
  } catch (error) {
    console.error("Error fetching freelancer stats:", error);
    return res.status(500).json({ error: "Failed to fetch stats" });
  }
};

// Check portfolio completion
export const checkPortfolioCompletion = async (req, res) => {
  try {
    const userId = req.userId;

    const profile = await prisma.freelancerProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const portfolioCount = await prisma.portfolioItem.count({
      where: { freelancerId: userId },
    });

    let completionPercentage = 0;
    const completionItems = {
      hasTitle: false,
      hasBio: false,
      hasSkills: false,
      hasLanguages: false,
      hasHourlyRate: false,
      hasPortfolioItems: false,
    };

    if (profile.title) {
      completionPercentage += 20;
      completionItems.hasTitle = true;
    }
    if (profile.bio && profile.bio.length > 50) {
      completionPercentage += 20;
      completionItems.hasBio = true;
    }
    if (profile.skills && profile.skills.length >= 3) {
      completionPercentage += 20;
      completionItems.hasSkills = true;
    }
    if (profile.languages && profile.languages.length > 0) {
      completionPercentage += 10;
      completionItems.hasLanguages = true;
    }
    if (profile.hourlyRate) {
      completionPercentage += 10;
      completionItems.hasHourlyRate = true;
    }
    if (portfolioCount >= 1) {
      completionPercentage += 20;
      completionItems.hasPortfolioItems = true;
    }

    // Update completion status
    await prisma.freelancerProfile.update({
      where: { userId },
      data: {
        isPortfolioComplete: completionPercentage >= 80,
        portfolioCompletionPercentage: completionPercentage,
      },
    });

    return res.status(200).json({
      isComplete: completionPercentage >= 80,
      completionPercentage,
      completionItems,
      message: completionPercentage >= 80
        ? "Portfolio is complete! You are visible to buyers."
        : "Complete your portfolio to become visible to buyers.",
    });
  } catch (error) {
    console.error("Error checking portfolio completion:", error);
    return res.status(500).json({ error: "Failed to check completion" });
  }
};
