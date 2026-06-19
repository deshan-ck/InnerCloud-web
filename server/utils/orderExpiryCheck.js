import { PrismaClient } from "@prisma/client";
import Stripe from "stripe";

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const checkAndCancelExpiredOrders = async () => {
  try {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    // Find all orders that are AWAITING_START and requirements were submitted > 24 hours ago
    const expiredOrders = await prisma.orders.findMany({
      where: {
        status: "AWAITING_START",
        requirementsSubmittedAt: {
          lt: twentyFourHoursAgo
        }
      },
      include: {
        gig: {
          include: {
            createdBy: {
              select: {
                id: true,
                fullName: true,
                username: true
              }
            }
          }
        },
        buyer: {
          select: {
            id: true,
            fullName: true,
            username: true
          }
        }
      }
    });

    if (expiredOrders.length > 0) {
      console.log(`[Expiry Check] Found ${expiredOrders.length} expired orders awaiting start. Auto-cancelling...`);
    }

    for (const order of expiredOrders) {
      console.log(`[Expiry Check] Auto-cancelling order #${order.id} due to freelancer inactivity.`);
      
      // Update order status to CANCELLED
      await prisma.orders.update({
        where: { id: order.id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancellationReason: "Auto-cancelled: Freelancer failed to start working within 24 hours of requirements submission."
        }
      });

      // Attempt Stripe Refund
      if (order.paymentIntent) {
        try {
          const refund = await stripe.refunds.create({
            payment_intent: order.paymentIntent,
          });
          console.log(`[Expiry Check] Successfully refunded payment intent ${order.paymentIntent} for order #${order.id}. Refund ID: ${refund.id}`);
        } catch (stripeErr) {
          console.error(`[Expiry Check] Failed to refund Stripe payment intent ${order.paymentIntent} for order #${order.id}:`, stripeErr.message);
        }
      } else {
        console.warn(`[Expiry Check] Order #${order.id} has no payment intent. Skipping Stripe refund.`);
      }

      // Create notification for buyer
      await prisma.notification.create({
        data: {
          userId: order.buyerId,
          type: "ORDER_RECEIVED",
          title: "Order Cancelled & Refunded",
          message: `Your order for "${order.gig.title}" was automatically cancelled and refunded because the freelancer did not start working within 24 hours.`,
          referenceId: order.id,
          referenceType: "ORDER",
        }
      });

      // Create notification for freelancer
      await prisma.notification.create({
        data: {
          userId: order.gig.userId,
          type: "ORDER_RECEIVED",
          title: "Order Auto-Cancelled",
          message: `Order #${order.id} for "${order.gig.title}" was automatically cancelled because you failed to start working within 24 hours.`,
          referenceId: order.id,
          referenceType: "ORDER",
        }
      });

      // Create system/automated chat message in order thread
      await prisma.message.create({
        data: {
          text: "System Note: This order was automatically cancelled and your payment has been refunded because the freelancer did not start working within 24 hours of requirements submission.",
          senderId: order.gig.userId, // Message appears as from the seller's thread or notification
          recipientId: order.buyerId,
          orderId: order.id,
        }
      });
    }
  } catch (error) {
    console.error("[Expiry Check] Error running checkAndCancelExpiredOrders:", error);
  }
};
