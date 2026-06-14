import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listPackages,
  getPackage,
  createPackage,
  updatePackage,
  deletePackage,
  addEvent,
  updateEvent,
  deleteEvent,
  getStats,
} from "../controllers/packageController";

const router = Router();

// Everything here is admin-only.
router.use(requireAuth);

router.get("/stats/overview", getStats);

router.get("/", listPackages);
router.post("/", createPackage);
router.get("/:id", getPackage);
router.patch("/:id", updatePackage);
router.delete("/:id", deletePackage);

router.post("/:id/events", addEvent);
router.patch("/:id/events/:eventId", updateEvent);
router.delete("/:id/events/:eventId", deleteEvent);

export default router;
