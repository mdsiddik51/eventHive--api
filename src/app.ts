import express, { Application } from "express";
import GlobalErrorHandlear from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
import { BookingRouter } from "./modules/booking/booking.route";
const app: Application = express();
app.use(express.json());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", BookingRouter);

app.use(GlobalErrorHandlear);
export default app;
