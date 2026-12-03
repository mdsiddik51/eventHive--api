import express, { Application } from "express";
import GlobalErrorHandlear from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
import { BookingRouter } from "./modules/booking/booking.route";
const app: Application = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to EventHive API 🚀",
        status: "Server is running",
        version: "1.0.0",
        endpoints: {
            events: "/api/events",
            users: "/api/users",
            bookings: "/api/bookings"
        }
    });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", BookingRouter);

app.use(GlobalErrorHandlear);
export default app;
