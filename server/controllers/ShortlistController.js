import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// AI-based shortlisting algorithm incorporating ratings, reviews, response time and skills matching
export const calculateFreelancerMatch = (freelancer, jobRequest) => {
  let matchScore = 0;
  const explanations = {
    skillsMatch: [],
    experienceMatch: "",
    ratingScore: 0,
    completionRate: 0,
    responseTime: "N/A",
    priceCompetitiveness: "",
    portfolioQuality: "",
    overallExplanation: ""
  };

  // 1. Skills matching (30 points)
  const freelancerSkills = freelancer.skills || freelancer.freelancerProfile?.skills || [];
  const requiredSkills = jobRequest.requiredSkills || [];
  const matchingSkills = requiredSkills.filter(skill => 
    freelancerSkills.some(fs => fs.toLowerCase().includes(skill.toLowerCase()))
  );
  const skillMatchPercentage = requiredSkills.length > 0 
    ? (matchingSkills.length / requiredSkills.length) * 100 
    : 0;
  matchScore += (skillMatchPercentage * 0.3);
  explanations.skillsMatch = matchingSkills;

  // 2. Rating score (30 points)
  const avgRating = freelancer.freelancerProfile?.averageRating || freelancer._avg?.rating || 0;
  matchScore += (avgRating / 5) * 30;
  explanations.ratingScore = avgRating;

  // 3. Reviews count (20 points)
  const reviewsCount = freelancer._count?.reviews || freelancer.reviews?.length || 0;
  const reviewsScore = Math.min(reviewsCount / 10, 1) * 20;
  matchScore += reviewsScore;
  explanations.completionRate = freelancer.freelancerProfile?.completedOrders || freelancer._count?.gigs || 0;

  // 4. Response Time (20 points)
  const responseTime = freelancer.freelancerProfile?.responseTime;
  let responseTimePoints = 10; // Default fallback points for N/A
  if (responseTime !== undefined && responseTime !== null) {
    explanations.responseTime = `${responseTime} hr${responseTime !== 1 ? 's' : ''}`;
    if (responseTime <= 2) {
      responseTimePoints = 20;
    } else if (responseTime <= 24) {
      responseTimePoints = Math.round(((24 - responseTime) / 22) * 20);
    } else {
      responseTimePoints = 0;
    }
  } else {
    explanations.responseTime = "N/A";
  }
  matchScore += responseTimePoints;

  // Experience match
  const totalOrders = freelancer.freelancerProfile?.completedOrders || freelancer._count?.gigs || 0;
  explanations.experienceMatch = `${totalOrders} orders completed with ${reviewsCount} reviews`;

  // Price competitiveness
  const freelancerAvgPrice = freelancer.avgPrice || freelancer.freelancerProfile?.hourlyRate || jobRequest.budgetMin;
  if (freelancerAvgPrice >= jobRequest.budgetMin && freelancerAvgPrice <= jobRequest.budgetMax) {
    explanations.priceCompetitiveness = `Budget-friendly: LKR ${freelancerAvgPrice} within your range`;
  } else if (freelancerAvgPrice < jobRequest.budgetMin) {
    explanations.priceCompetitiveness = `Economical: LKR ${freelancerAvgPrice} below your minimum budget`;
  } else {
    explanations.priceCompetitiveness = `Premium: LKR ${freelancerAvgPrice} (may offer higher quality)`;
  }

  // Portfolio quality
  const portfolioItems = freelancer._count?.gigs || 0;
  explanations.portfolioQuality = portfolioItems > 5 
    ? `Strong portfolio with ${portfolioItems} showcased projects` 
    : `Growing portfolio with ${portfolioItems} projects`;

  // Overall explanation
  explanations.overallExplanation = `Matched ${Math.round(skillMatchPercentage)}% of required skills. Has a rating of ${avgRating.toFixed(1)}/5.0 with ${reviewsCount} reviews. Response time: ${explanations.responseTime}.`;

  return { matchScore, ...explanations };
};

// Generate shortlist for job request
export const generateShortlist = async (req, res) => {
  try {
    const { id } = req.params; // job request id
    const userId = req.userId;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get all active freelancers with their stats
    const freelancers = await prisma.user.findMany({
      where: {
        role: "FREELANCER",
        accountStatus: "ACTIVE",
      },
      include: {
        gigs: {
          select: {
            category: true,
            price: true,
          }
        },
        reviews: {
          select: {
            rating: true,
          }
        },
        freelancerProfile: true,
        _count: {
          select: {
            gigs: true,
            reviews: true,
          }
        },
      },
    });

    // Calculate match scores for all freelancers
    const scoredFreelancers = freelancers.map(freelancer => {
      // Extract skills from gigs description (simplified)
      const skills = freelancer.description?.split(/[,\s]+/).filter(Boolean) || [];
      const avgPrice = freelancer.gigs.length > 0 
        ? freelancer.gigs.reduce((sum, g) => sum + g.price, 0) / freelancer.gigs.length 
        : 0;
      
      const _avg = {
        rating: freelancer.reviews.length > 0
          ? freelancer.reviews.reduce((sum, r) => sum + r.rating, 0) / freelancer.reviews.length
          : 0
      };

      const matchData = calculateFreelancerMatch(
        { ...freelancer, skills, avgPrice, _avg },
        jobRequest
      );

      return {
        freelancerId: freelancer.id,
        ...matchData,
      };
    });

    // Sort by match score and get top 3
    const topThree = scoredFreelancers
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 3);

    // Delete existing shortlist
    await prisma.shortlist.deleteMany({
      where: { jobRequestId: parseInt(id) },
    });

    // Create new shortlist entries
    const shortlistPromises = topThree.map((item, index) => 
      prisma.shortlist.create({
        data: {
          jobRequestId: parseInt(id),
          freelancerId: item.freelancerId,
          rank: index + 1,
          matchScore: item.matchScore,
          skillsMatch: item.skillsMatch,
          experienceMatch: item.experienceMatch,
          ratingScore: item.ratingScore,
          completionRate: item.completionRate,
          responseTime: item.responseTime,
          priceCompetitiveness: item.priceCompetitiveness,
          portfolioQuality: item.portfolioQuality,
          overallExplanation: item.overallExplanation,
        },
      })
    );

    await Promise.all(shortlistPromises);

    // Update job request status
    await prisma.jobRequest.update({
      where: { id: parseInt(id) },
      data: { status: "SHORTLISTING" },
    });

    res.json({ 
      message: "Shortlist generated successfully",
      count: topThree.length 
    });
  } catch (error) {
    console.error("Generate shortlist error:", error);
    res.status(500).json({ error: "Failed to generate shortlist" });
  }
};

// Get shortlisted freelancers (enriched and dynamically sorted/re-ranked by matchScore if they are manual applicants)
export const getShortlist = async (req, res) => {
  try {
    const { id } = req.params; // job request id
    const userId = req.userId;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Fetch current shortlist items
    const shortlist = await prisma.shortlist.findMany({
      where: { jobRequestId: parseInt(id) },
    });

    let enrichedShortlist = [];
    if (shortlist.length > 0) {
      const scoredItems = await Promise.all(
        shortlist.map(async (item) => {
          const freelancer = await prisma.user.findUnique({
            where: { id: item.freelancerId },
            select: {
              id: true,
              fullName: true,
              username: true,
              description: true,
              profileImage: true,
              freelancerProfile: true,
              _count: {
                select: {
                  gigs: true,
                  reviews: true,
                }
              },
              reviews: {
                select: {
                  rating: true,
                }
              },
              gigs: {
                take: 3,
                orderBy: { createdAt: "desc" },
                select: {
                  id: true,
                  title: true,
                  images: true,
                  price: true,
                }
              }
            },
          });

          const skills = freelancer?.description?.split(/[,\s]+/).filter(Boolean) || [];
          const avgPrice = freelancer?.gigs.length > 0 
            ? freelancer.gigs.reduce((sum, g) => sum + g.price, 0) / freelancer.gigs.length 
            : 0;
          
          const _avg = {
            rating: freelancer?.reviews.length > 0
              ? freelancer.reviews.reduce((sum, r) => sum + r.rating, 0) / freelancer.reviews.length
              : 0
          };

          const matchData = calculateFreelancerMatch(
            { ...freelancer, skills, avgPrice, _avg },
            jobRequest
          );

          return {
            ...item,
            ...matchData,
            freelancer,
          };
        })
      );

      // Sort by match score descending
      scoredItems.sort((a, b) => b.matchScore - a.matchScore);

      // Update ranks in the database
      await Promise.all(
        scoredItems.map((item, idx) =>
          prisma.shortlist.update({
            where: { id: item.id },
            data: {
              rank: idx + 1,
              matchScore: item.matchScore,
              skillsMatch: item.skillsMatch,
              experienceMatch: item.experienceMatch,
              ratingScore: item.ratingScore,
              completionRate: item.completionRate,
              responseTime: item.responseTime,
              priceCompetitiveness: item.priceCompetitiveness,
              portfolioQuality: item.portfolioQuality,
              overallExplanation: item.overallExplanation,
            }
          })
        )
      );

      // Fetch the updated shortlist ordered by rank asc
      const updatedShortlist = await prisma.shortlist.findMany({
        where: { jobRequestId: parseInt(id) },
        orderBy: { rank: "asc" },
      });

      enrichedShortlist = updatedShortlist.map(item => {
        const matchingScoredItem = scoredItems.find(si => si.freelancerId === item.freelancerId);
        return {
          ...item,
          freelancer: matchingScoredItem?.freelancer,
        };
      });
    }

    res.json({ shortlist: enrichedShortlist });
  } catch (error) {
    console.error("Get shortlist error:", error);
    res.status(500).json({ error: "Failed to fetch shortlist" });
  }
};

// Select freelancer from shortlist
export const selectFreelancer = async (req, res) => {
  try {
    const { id } = req.params; // job request id
    const { freelancerId } = req.body;
    const userId = req.userId;

    if (!freelancerId) {
      return res.status(400).json({ error: "Freelancer ID is required" });
    }

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
      include: {
        shortlistedFreelancers: true,
      }
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if freelancer is in shortlist
    const isShortlisted = jobRequest.shortlistedFreelancers.some(
      sf => sf.freelancerId === freelancerId
    );

    if (!isShortlisted) {
      return res.status(400).json({ error: "Freelancer not in shortlist" });
    }

    // Update job request
    const updated = await prisma.jobRequest.update({
      where: { id: parseInt(id) },
      data: {
        selectedFreelancerId: freelancerId,
        status: "FREELANCER_SELECTED",
      },
    });

    res.json({ 
      message: "Freelancer selected successfully",
      jobRequest: updated 
    });
  } catch (error) {
    console.error("Select freelancer error:", error);
    res.status(500).json({ error: "Failed to select freelancer" });
  }
};

// Compare shortlisted freelancers
export const compareFreelancers = async (req, res) => {
  try {
    const { id } = req.params; // job request id
    const userId = req.userId;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const shortlist = await prisma.shortlist.findMany({
      where: { jobRequestId: parseInt(id) },
      orderBy: { rank: "asc" },
    });

    // Fetch detailed freelancer info
    const comparison = await Promise.all(
      shortlist.map(async (item) => {
        const freelancer = await prisma.user.findUnique({
          where: { id: item.freelancerId },
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: true,
            freelancerProfile: true,
            _count: {
              select: { gigs: true, reviews: true }
            },
            reviews: {
              select: { rating: true }
            }
          },
        });

        return {
          rank: item.rank,
          freelancerId: item.freelancerId,
          name: freelancer?.fullName || freelancer?.username,
          avatar: freelancer?.profileImage,
          matchScore: item.matchScore,
          skillsMatch: item.skillsMatch,
          rating: item.ratingScore,
          completionRate: item.completionRate,
          priceCompetitiveness: item.priceCompetitiveness,
          portfolioQuality: item.portfolioQuality,
          totalProjects: freelancer?._count.gigs || 0,
          totalReviews: freelancer?._count.reviews || 0,
          explanation: item.overallExplanation,
        };
      })
    );

    res.json({ comparison });
  } catch (error) {
    console.error("Compare freelancers error:", error);
    res.status(500).json({ error: "Failed to compare freelancers" });
  }
};
