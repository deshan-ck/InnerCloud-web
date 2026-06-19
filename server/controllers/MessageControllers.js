import { PrismaClient } from "@prisma/client";

// Detect private contact details (emails, phone numbers, and common social handles/links)
const detectPrivateContactDetails = (text) => {
  if (!text) return false;

  // 1. Email detection
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;
  if (emailRegex.test(text)) return true;

  // 2. Phone number / Digit sequence (7+ digits to cover local and international patterns)
  // Ensures standard prices/years like "LKR 1,500" or "in 2026" are not blocked by checking word boundaries
  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\b\d{7,15}\b/;
  if (phoneRegex.test(text)) return true;

  // 3. Social media keywords and handle references
  const socialKeywords = [
    /wa\.me\//i,
    /t\.me\//i,
    /whatsapp/i,
    /telegram/i,
    /skype/i,
    /discord/i,
    /viber/i,
    /zoom\.us/i,
    /facebook\.com/i,
    /instagram\.com/i,
    /linkedin\.com/i,
    /phone number/i,
    /mobile number/i,
    /contact number/i,
    /email me/i,
    /my email/i,
    /gmail/i
  ];

  for (const regex of socialKeywords) {
    if (regex.test(text)) return true;
  }

  return false;
};

export const addMessage = async (req, res, next) => {
  try {
    const prisma = new PrismaClient();
    const senderId = parseInt(req.userId);
    const { message, recipentId } = req.body;
    const id = parseInt(req.params.orderId); // This can be orderId or gigId (from Contact Seller)
    const isUser = req.query.isUser === "true";

    if (!message) {
      return res.status(400).send("Message text is required.");
    }

    if (!senderId) {
      return res.status(401).send("Unauthorized");
    }

    // Filter private contact details
    if (detectPrivateContactDetails(message)) {
      try {
        const admins = await prisma.user.findMany({
          where: { role: "ADMIN" },
          select: { id: true },
        });

        if (admins.length > 0) {
          const sender = await prisma.user.findUnique({
            where: { id: senderId },
            select: { username: true, fullName: true },
          });

          await Promise.all(
            admins.map((admin) =>
              prisma.notification.create({
                data: {
                  userId: admin.id,
                  type: "MESSAGE_RECEIVED",
                  title: "Policy Violation Warning",
                  message: `User @${sender?.username || "unknown"} (${sender?.fullName || "N/A"}) tried to send restricted details: "${message.substring(0, 100)}${message.length > 100 ? "..." : ""}"`,
                },
              })
            )
          );
        }
      } catch (notifyErr) {
        console.error("Failed to notify admins of policy violation:", notifyErr);
      }

      return res.status(400).json({
        error: "Sharing private contact details (such as emails, phone numbers, or social media accounts) is against our Terms of Service."
      });
    }

    if (isUser) {
      const otherUser = await prisma.user.findUnique({
        where: { id },
      });

      if (otherUser) {
        const savedMessage = await prisma.message.create({
          data: {
            text: message,
            sender: { connect: { id: senderId } },
            recipient: { connect: { id } },
          },
        });
        return res.status(201).json({ message: savedMessage });
      }
      return res.status(404).send("User not found.");
    }

    // 1. Check if the ID refers to an Order
    const order = await prisma.orders.findUnique({
      where: { id },
      include: { gig: true }
    });

    if (order) {
      const resolvedRecipientId = parseInt(recipentId) || (order.buyerId === senderId ? order.gig.userId : order.buyerId);
      const savedMessage = await prisma.message.create({
        data: {
          text: message,
          sender: { connect: { id: senderId } },
          recipient: { connect: { id: resolvedRecipientId } },
          order: { connect: { id } },
        },
      });
      return res.status(201).json({ message: savedMessage });
    }

    // 2. Check if the ID refers to a Gig (Pre-sales chat thread)
    const gig = await prisma.gigs.findUnique({
      where: { id },
    });

    if (gig) {
      const resolvedRecipientId = parseInt(recipentId) || gig.userId;
      const savedMessage = await prisma.message.create({
        data: {
          text: message,
          sender: { connect: { id: senderId } },
          recipient: { connect: { id: resolvedRecipientId } },
          gig: { connect: { id } },
        },
      });
      return res.status(201).json({ message: savedMessage });
    }

    return res.status(404).send("Order or Gig thread not found.");
  } catch (err) {
    console.error("Error adding message:", err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getMessages = async (req, res, next) => {
  try {
    if (req.params.orderId && req.userId) {
      const id = parseInt(req.params.orderId);
      const currentUserId = parseInt(req.userId);
      const prisma = new PrismaClient();
      const isUser = req.query.isUser === "true";

      if (isUser) {
        const otherUser = await prisma.user.findUnique({
          where: { id },
          select: { id: true, fullName: true, username: true, profileImage: true }
        });

        if (otherUser) {
          const messages = await prisma.message.findMany({
            where: {
              gigId: null,
              orderId: null,
              OR: [
                { senderId: currentUserId, recipientId: id },
                { senderId: id, recipientId: currentUserId },
              ]
            },
            orderBy: { createdAt: "asc" },
          });

          // Mark received messages as read
          await prisma.message.updateMany({
            where: {
              gigId: null,
              orderId: null,
              senderId: id,
              recipientId: currentUserId,
            },
            data: { isRead: true },
          });

          const recipentId = id;
          return res.status(200).json({ messages, recipentId, recipient: otherUser });
        }
        return res.status(404).send("User not found.");
      }

      // 1. Check if it's an Order
      const order = await prisma.orders.findUnique({
        where: { id },
        include: { gig: true },
      });

      if (order) {
        const messages = await prisma.message.findMany({
          where: { orderId: id },
          orderBy: { createdAt: "asc" },
        });

        // Mark received messages as read
        await prisma.message.updateMany({
          where: {
            orderId: id,
            recipientId: currentUserId,
          },
          data: { isRead: true },
        });

        const recipentId = order.buyerId === currentUserId ? order.gig.userId : order.buyerId;
        const recipientUser = await prisma.user.findUnique({
          where: { id: recipentId },
          select: { id: true, fullName: true, username: true, profileImage: true }
        });
        return res.status(200).json({ messages, recipentId, recipient: recipientUser });
      }

      // 2. Check if it's a pre-sales gig-level chat thread
      const gig = await prisma.gigs.findUnique({
        where: { id },
      });

      if (gig) {
        // Resolve the buyerId.
        // If the current user is NOT the gig creator, then they are the buyer.
        // If the current user IS the gig creator (seller), the buyerId must be passed via query string.
        let buyerId = parseInt(req.query.buyerId);
        if (isNaN(buyerId)) {
          // Fallback: search conversation history to deduce the buyer
          const lastMsg = await prisma.message.findFirst({
            where: {
              gigId: id,
              OR: [
                { senderId: currentUserId },
                { recipientId: currentUserId }
              ]
            },
            orderBy: { createdAt: "desc" }
          });
          if (lastMsg) {
            buyerId = lastMsg.senderId === currentUserId ? lastMsg.recipientId : lastMsg.senderId;
          }
        }

        const resolvedBuyerId = gig.userId === currentUserId ? buyerId : currentUserId;

        if (!resolvedBuyerId) {
          return res.status(200).json({ messages: [], recipentId: gig.userId });
        }

        const messages = await prisma.message.findMany({
          where: {
            gigId: id,
            OR: [
              { senderId: currentUserId, recipientId: resolvedBuyerId },
              { senderId: resolvedBuyerId, recipientId: currentUserId },
            ]
          },
          orderBy: { createdAt: "asc" },
        });

        // Mark received messages as read
        await prisma.message.updateMany({
          where: {
            gigId: id,
            senderId: resolvedBuyerId,
            recipientId: currentUserId,
          },
          data: { isRead: true },
        });

        const recipentId = gig.userId === currentUserId ? resolvedBuyerId : gig.userId;
        const recipientUser = await prisma.user.findUnique({
          where: { id: recipentId },
          select: { id: true, fullName: true, username: true, profileImage: true }
        });
        return res.status(200).json({ messages, recipentId, recipient: recipientUser });
      }

      return res.status(404).send("Conversation not found.");
    }
    return res.status(400).send("Conversation/Order ID is required.");
  } catch (err) {
    console.error("Error fetching messages:", err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getUnreadMessages = async (req, res, next) => {
  try {
    if (req.userId) {
      const prisma = new PrismaClient();
      const messages = await prisma.message.findMany({
        where: {
          recipientId: req.userId,
          isRead: false,
        },
        include: {
          sender: true,
        },
      });
      return res.status(200).json({ messages });
    }
    return res.status(400).send("User id is required.");
  } catch (err) {
    console.error("Error fetching unread messages:", err);
    return res.status(500).send("Internal Server Error");
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    if (req.userId && req.params.messageId) {
      const prisma = new PrismaClient();
      await prisma.message.update({
        where: { id: parseInt(req.params.messageId) },
        data: { isRead: true },
      });
      return res.status(200).send("Message mark as read.");
    }
    return res.status(400).send("User id and message Id is required.");
  } catch (err) {
    console.error("Error marking message as read:", err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getConversations = async (req, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).send("Unauthorized");
    }
    const currentUserId = parseInt(req.userId);
    const prisma = new PrismaClient();

    // Fetch all messages related to current user
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId },
          { recipientId: currentUserId }
        ]
      },
      include: {
        sender: { select: { id: true, fullName: true, username: true, profileImage: true } },
        recipient: { select: { id: true, fullName: true, username: true, profileImage: true } },
        order: { select: { id: true, gig: { select: { title: true } } } },
        gig: { 
          select: { 
            id: true, 
            title: true, 
            userId: true,
            createdBy: { select: { id: true } } 
          } 
        }
      },
      orderBy: { createdAt: "desc" }
    });

    const threadsMap = {};

    for (const msg of messages) {
      let threadKey = "";
      let title = "";
      let type = "";
      let otherUser = null;
      let referenceId = null;

      if (msg.orderId) {
        threadKey = `order-${msg.orderId}`;
        title = msg.order?.gig?.title || `Order #${msg.orderId}`;
        type = "ORDER";
        otherUser = msg.senderId === currentUserId ? msg.recipient : msg.sender;
        referenceId = msg.orderId;
      } else if (msg.gigId) {
        // Pre-sales chat
        const sellerId = msg.gig?.userId;
        const buyerId = msg.senderId === sellerId ? msg.recipientId : msg.senderId;
        threadKey = `gig-${msg.gigId}-${buyerId}`;
        title = msg.gig?.title || "Pre-sales Inquiry";
        type = "GIG";
        otherUser = msg.senderId === currentUserId ? msg.recipient : msg.sender;
        referenceId = msg.gigId;
      } else {
        // Fallback
        const otherUserId = msg.senderId === currentUserId ? msg.recipientId : msg.senderId;
        threadKey = `user-${otherUserId}`;
        title = "Direct Message";
        type = "DIRECT";
        otherUser = msg.senderId === currentUserId ? msg.recipient : msg.sender;
        referenceId = otherUserId;
      }

      if (!threadsMap[threadKey]) {
        threadsMap[threadKey] = {
          threadKey,
          title,
          type,
          otherUser,
          referenceId,
          buyerId: msg.gigId ? (msg.senderId === msg.gig.userId ? msg.recipientId : msg.senderId) : null,
          lastMessage: {
            text: msg.text,
            createdAt: msg.createdAt,
            senderId: msg.senderId,
            isRead: msg.isRead
          },
          unreadCount: 0
        };
      }

      // If message is unread and recipient is current user, increment unread count
      if (!msg.isRead && msg.recipientId === currentUserId) {
        threadsMap[threadKey].unreadCount += 1;
      }
    }

    const conversations = Object.values(threadsMap).sort((a, b) => 
      new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
    );

    return res.status(200).json({ conversations });
  } catch (err) {
    console.error("Error fetching conversations:", err);
    return res.status(500).send("Internal Server Error");
  }
};
