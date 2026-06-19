import { PrismaClient } from "@prisma/client";

export const getSellerData = async (req, res, next) => {
  try {
    if (req.userId) {
      const prisma = new PrismaClient();
      const gigs = await prisma.gigs.count({ where: { userId: req.userId } });
      const {
        _count: { id: orders },
      } = await prisma.orders.aggregate({
        where: {
          isCompleted: true,
          gig: {
            createdBy: {
              id: req.userId,
            },
          },
        },
        _count: {
          id: true,
        },
      });
      const unreadMessages = await prisma.message.count({
        where: {
          recipientId: req.userId,
          isRead: false,
        },
      });

      const today = new Date();
      const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const thisYear = new Date(today.getFullYear(), 0, 1);

      const {
        _sum: { price: revenue },
      } = await prisma.orders.aggregate({
        where: {
          gig: {
            createdBy: {
              id: req.userId,
            },
          },
          isCompleted: true,
          createdAt: {
            gte: thisYear,
          },
        },
        _sum: {
          price: true,
        },
      });

      const {
        _sum: { price: dailyRevenue },
      } = await prisma.orders.aggregate({
        where: {
          gig: {
            createdBy: {
              id: req.userId,
            },
          },
          isCompleted: true,
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
        _sum: {
          price: true,
        },
      });

      const {
        _sum: { price: monthlyRevenue },
      } = await prisma.orders.aggregate({
        where: {
          gig: {
            createdBy: {
              id: req.userId,
            },
          },
          isCompleted: true,
          createdAt: {
            gte: thisMonth,
          },
        },
        _sum: {
          price: true,
        },
      });

      // 1. Fetch FreelancerProfile baseline data
      const profile = await prisma.freelancerProfile.findUnique({
        where: { userId: req.userId },
      });

      // 2. Response Rate calculation from actual Message history
      const receivedThreads = await prisma.message.groupBy({
        by: ["senderId"],
        where: { recipientId: req.userId },
        _count: true,
      });
      const sentThreads = await prisma.message.groupBy({
        by: ["recipientId"],
        where: { senderId: req.userId },
        _count: true,
      });

      let responseRate = 100;
      if (receivedThreads.length > 0) {
        const sentDestinations = new Set(sentThreads.map((t) => t.recipientId));
        const repliedCount = receivedThreads.filter((t) => sentDestinations.has(t.senderId)).length;
        responseRate = Math.round((repliedCount / receivedThreads.length) * 100);
      }

      // 3. Response Time calculation from message logs
      let responseTime = profile?.responseTime;
      if (responseTime === null || responseTime === undefined) {
        const allMessages = await prisma.message.findMany({
          where: {
            OR: [
              { senderId: req.userId },
              { recipientId: req.userId },
            ],
          },
          orderBy: { createdAt: "asc" },
        });

        const threads = {};
        allMessages.forEach((msg) => {
          const otherId = msg.senderId === req.userId ? msg.recipientId : msg.senderId;
          if (!threads[otherId]) threads[otherId] = [];
          threads[otherId].push(msg);
        });

        let totalDelay = 0;
        let replyCount = 0;

        Object.keys(threads).forEach((otherId) => {
          const msgs = threads[otherId];
          let lastReceivedTime = null;
          for (const msg of msgs) {
            if (msg.recipientId === req.userId) {
              if (!lastReceivedTime) {
                lastReceivedTime = new Date(msg.createdAt);
              }
            } else {
              if (lastReceivedTime) {
                const delay = (new Date(msg.createdAt) - lastReceivedTime) / (1000 * 60 * 60); // hours
                totalDelay += delay;
                replyCount++;
                lastReceivedTime = null;
              }
            }
          }
        });

        if (replyCount > 0) {
          responseTime = Math.max(1, Math.round(totalDelay / replyCount));
        } else {
          responseTime = 1;
        }
      }

      // 4. Completion Rate from actual orders
      const totalOrdersCount = await prisma.orders.count({
        where: {
          gig: {
            userId: req.userId,
          },
        },
      });
      const completedOrdersCount = await prisma.orders.count({
        where: {
          gig: {
            userId: req.userId,
          },
          status: "COMPLETED",
        },
      });
      const completionRate = totalOrdersCount > 0 ? Math.round((completedOrdersCount / totalOrdersCount) * 100) : 100;

      // 5. On-Time Delivery Rate from order delivery timestamps
      const deliveries = await prisma.orders.findMany({
        where: {
          gig: {
            userId: req.userId,
          },
          status: "COMPLETED",
          deliveredAt: { not: null },
        },
        include: { gig: true },
      });
      let onTimeCount = 0;
      deliveries.forEach((order) => {
        const dueDate = new Date(new Date(order.createdAt).getTime() + order.gig.deliveryTime * 24 * 60 * 60 * 1000);
        if (new Date(order.deliveredAt) <= dueDate) {
          onTimeCount++;
        }
      });
      const onTimeRate = deliveries.length > 0 ? Math.round((onTimeCount / deliveries.length) * 100) : 100;

      // 6. Seller Rating from actual reviews
      const reviewAggregate = await prisma.reviews.aggregate({
        where: {
          gig: {
            userId: req.userId,
          },
        },
        _avg: {
          rating: true,
        },
      });
      const averageRating = reviewAggregate._avg.rating ? parseFloat(reviewAggregate._avg.rating.toFixed(1)) : (profile?.averageRating || 5.0);

      return res.status(200).json({
        dashboardData: {
          orders,
          gigs,
          unreadMessages,
          dailyRevenue: Math.round((dailyRevenue || 0) * 0.9),
          monthlyRevenue: Math.round((monthlyRevenue || 0) * 0.9),
          revenue: Math.round((revenue || 0) * 0.9),
          responseRate,
          responseTime,
          completionRate,
          onTimeRate,
          rating: averageRating,
        },
      });
    }
    return res.status(400).send("User id is required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};
