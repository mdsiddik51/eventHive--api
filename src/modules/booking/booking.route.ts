import { Router } from "express";
import { BookingController } from "./booking.controller";
import Auth from "../../middleware/auth.middleware";

const router = Router();
router.route("/").post(Auth("organizer", "attendee"), BookingController.BookTickets);
router.route("/").get(Auth() , BookingController.GetBookin);
router.route("/:id/cancel").patch(Auth() , BookingController.canselBooking);

export const BookingRouter = router;
