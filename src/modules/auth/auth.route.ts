import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.route("/signup").post(authController.RegistrationUser);
router.route("/login").post(authController.loginUser);

export const authRouter = router;
