import "dotenv/config";
import express from 'express';
import cors from 'cors';
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.route.js";
import authUserRoutes from "./routes/auth.route.js";
import eventRoutes from "./routes/event.route.js";
import bookingRoutes from "./routes/booking.route.js";
const app= express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authUserRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
await connectDB();

const PORT= process.env.PORT || 5000;

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});
