import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./lib/env";
import { notFound, errorHandler } from "./middleware/error";
import authRoutes from "./routes/auth";
import packageRoutes from "./routes/packages";
import trackingRoutes from "./routes/tracking";
import statusRoutes from "./routes/statuses";

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / curl (no origin) and any configured origin.
      if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
      // Allow any localhost port during local development (Vite may shift ports).
      if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "velora-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/track", trackingRoutes);
app.use("/api/statuses", statusRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`✦ Velora API running on http://localhost:${env.port}`);
});
