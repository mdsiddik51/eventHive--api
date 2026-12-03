import { Router } from "express";
import { eventController } from "./event.controller";
import Auth from "../../middleware/auth.middleware";

const router = Router();
router.route("/").post( Auth("organizer") , eventController.postEvent);
router.route("/").get(eventController.Getevent);
router.route("/:id").get(eventController.GetsingleEvents);
router.route("/:id").patch(Auth("organizer"),eventController.UpdateEvents);
router.route("/:id").delete(Auth("organizer"),eventController.DeleteEvents);



export const eventRouter = router;
