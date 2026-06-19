import { PrismaClient } from "@prisma/client";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createOrder = async (req, res, next) => {
  try {
    if (req.body.gigId) {
      const { gigId, jobRequestId } = req.body;
      const prisma = new PrismaClient();
      const gig = await prisma.gigs.findUnique({
        where: { id: parseInt(gigId) },
      });

      if (!gig) {
        return res.status(404).send("Gig not found.");
      }

      let orderPrice = gig.price;

      if (jobRequestId) {
        const jobReq = await prisma.jobRequest.findUnique({
          where: { id: parseInt(jobRequestId) },
        });
        if (jobReq) {
          orderPrice = jobReq.budgetMax;
        }
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: orderPrice * 100,
        currency: "lkr",
        automatic_payment_methods: {
          enabled: true,
        },
      });

      await prisma.orders.create({
        data: {
          paymentIntent: paymentIntent.id,
          price: orderPrice,
          status: "PENDING",
          buyer: { connect: { id: req?.userId } },
          gig: { connect: { id: gig?.id } },
          freelancerId: gig.userId,
        },
      });

      res.status(200).send({
        clientSecret: paymentIntent.client_secret,
        price: orderPrice,
      });
    } else {
      res.status(400).send("Gig id is required.");
    }
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const confirmOrder = async (req, res, next) => {
  try {
    if (req.body.paymentIntent) {
      const prisma = new PrismaClient();
      const order = await prisma.orders.update({
        where: { paymentIntent: req.body.paymentIntent },
        data: { isCompleted: true },
        include: {
          gig: true,
          buyer: true,
        },
      });

      // Notify seller of payment and new order
      await prisma.notification.create({
        data: {
          userId: order.gig.userId,
          type: "PAYMENT_RECEIVED",
          title: "New Order & Payment Received",
          message: `You received a new order for "${order.gig.title}" from ${order.buyer.fullName || order.buyer.username}. Awaiting buyer requirements.`,
          referenceId: order.id,
          referenceType: "ORDER",
        },
      });

      return res.status(200).json({ message: "Order confirmed successfully", orderId: order.id });
    }
    return res.status(400).send("Payment intent is required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getBuyerOrders = async (req, res, next) => {
  try {
    if (req.userId) {
      const prisma = new PrismaClient();
      const orders = await prisma.orders.findMany({
        where: { buyerId: req.userId },
        include: { gig: true },
        orderBy: { createdAt: "desc" },
      });
      return res.status(200).json({ orders });
    }
    return res.status(400).send("User id is required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getSellerOrders = async (req, res, next) => {
  try {
    if (req.userId) {
      const prisma = new PrismaClient();
      const orders = await prisma.orders.findMany({
        where: {
          gig: {
            createdBy: {
              id: parseInt(req.userId),
            },
          },
        },
        include: {
          gig: true,
          buyer: true,
        },
        orderBy: { createdAt: "desc" },
      });
      return res.status(200).json({ orders });
    }
    return res.status(400).send("User id is required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};
