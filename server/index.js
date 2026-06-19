import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/AuthRoutes.js";
import adminRoutes from "./routes/AdminRoutes.js";
import cookieParser from "cookie-parser";
import { gigRoutes } from "./routes/GigRoutes.js";
import { orderRoutes } from "./routes/OrderRoutes.js";
import { messageRoutes } from "./routes/MessageRoutes.js";
import { dashboardRoutes } from "./routes/DashboardRoutes.js";
import jobRequestRoutes from "./routes/JobRequestRoutes.js";
import shortlistRoutes from "./routes/ShortlistRoutes.js";
import orderManagementRoutes from "./routes/OrderManagementRoutes.js";
import disputeRoutes from "./routes/DisputeRoutes.js";
import reviewRoutes from "./routes/ReviewRoutes.js";
import freelancerRoutes from "./routes/FreelancerRoutes.js";
import portfolioRoutes from "./routes/PortfolioRoutes.js";
import notificationRoutes from "./routes/NotificationRoutes.js";
import { checkAndCancelExpiredOrders } from "./utils/orderExpiryCheck.js";

dotenv.config();

const app = express();
const port = process.env.PORT;

app.use(
  cors({
    origin: [process.env.ORIGIN],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
);

app.use("/uploads", express.static("uploads"));
app.use("/uploads/profiles", express.static("uploads/profiles"));

app.use(cookieParser());
app.use(express.json());



app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/gigs", gigRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/job-requests", jobRequestRoutes);
app.use("/api/shortlist", shortlistRoutes);
app.use("/api/order-management", orderManagementRoutes);
app.use("/api/disputes", disputeRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/freelancer", freelancerRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/notifications", notificationRoutes);

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
  
  // Start the 24h order inactivity expiry check timer (runs every 1 minute)
  setInterval(() => {
    checkAndCancelExpiredOrders();
  }, 60000);
});

// Trigger restart to load new Prisma client (restarted)
