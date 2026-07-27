import cors from "cors";
import cookieParser from "cookie-parser";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes";
import favoriteRoutes from "./routes/favoriteRoutes";
import mealPlanRoutes from "./routes/mealPlanRoutes";
import { preventSensitiveCaching, verifyRequestOrigin } from "./middleware/requestSecurity";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(cors({
    origin: (process.env.CORS_ORIGIN ?? "http://localhost:3000").split(",").map((value) => value.trim()),
    credentials: true,
  }));
  app.use(express.json({ limit: "32kb" }));
  app.use(cookieParser());
  app.use("/api/v1", verifyRequestOrigin);
  app.use("/api/v1/auth", preventSensitiveCaching);
  app.use("/api/v1", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: process.env.NODE_ENV === "test" ? 10_000 : 500,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many requests. Please slow down." },
  }));

  app.get("/health", (_req, res) => res.json({ status: "ok", service: "spicetrail-api" }));
  app.use("/api/v1/auth", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: process.env.NODE_ENV === "test" ? 1000 : 30,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many authentication attempts. Please try again later." },
  }));
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/favorites", favoriteRoutes);
  app.use("/api/v1/meal-plan", mealPlanRoutes);

  app.use((_req, res) => res.status(404).json({ message: "Route not found" }));
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    const status = typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status: unknown }).status)
      : 500;
    res.status(status >= 400 && status < 500 ? status : 500).json({
      message: status >= 400 && status < 500 ? "Invalid request" : "Internal server error",
    });
  });

  return app;
}
