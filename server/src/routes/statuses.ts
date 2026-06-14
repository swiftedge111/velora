import { Router } from "express";
import { STATUS_CATALOG } from "../statusCatalog";

const router = Router();

// Public — the catalog of statuses with their meanings/tones.
router.get("/", (_req, res) => {
  res.json({ statuses: STATUS_CATALOG });
});

export default router;
