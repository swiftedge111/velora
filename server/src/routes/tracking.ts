import { Router } from "express";
import { track } from "../controllers/trackingController";

const router = Router();

// Public — no auth.
router.get("/:trackingNumber", track);

export default router;
