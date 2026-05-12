import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import router from "./routes";
import { logger } from "./lib/logger";
import {
  generalLimiter,
  publicReadLimiter,
  bookingLimiter,
  chatLimiter,
} from "./middlewares/rateLimiter";

const app: Express = express();

// ── Trust proxy (needed behind Railway / Render / Nginx) ──────────────────────
app.set("trust proxy", 1);

// ── Request logging ───────────────────────────────────────────────────────────
app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// ── Security headers ──────────────────────────────────────────────────────────
app.use(
  helmet({
    // CSP is handled by the frontend (Vite)
    contentSecurityPolicy: false,
    // Allow cross-origin resources for the Clerk proxy
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// ── Clerk proxy (must be before CORS) ─────────────────────────────────────────
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(cors({ credentials: true, origin: true }));

// ── Rate limiting (applied before body parsers) ───────────────────────────────
// Most-specific routes first; express-rate-limit matches on the path prefix
app.use("/api/public/bookings", bookingLimiter);
app.use("/api/public/chat", chatLimiter);
app.use("/api/public", publicReadLimiter);
app.use("/api", generalLimiter);

// ── Body parsers ──────────────────────────────────────────────────────────────
// Stripe webhooks require the raw request body for signature verification.
// This middleware must be registered BEFORE express.json() so the raw buffer
// is preserved on this route only.
app.use("/api/stripe/webhook", express.raw({ type: "application/json" }));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// ── Clerk auth ────────────────────────────────────────────────────────────────
app.use(
  clerkMiddleware((req) => ({
    publishableKey: publishableKeyFromHost(
      getClerkProxyHost(req) ?? "",
      process.env.CLERK_PUBLISHABLE_KEY,
    ),
  })),
);

// ── API routes ────────────────────────────────────────────────────────────────
app.use("/api", router);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "NOT_FOUND", message: "Route not found" });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const logFn = (req as any).log ?? logger;
  logFn.error({ err }, "Unhandled error");
  if (!res.headersSent) {
    res.status(500).json({ error: "INTERNAL_ERROR", message: "Internal server error" });
  }
});

export default app;
