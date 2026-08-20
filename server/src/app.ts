import express from "express";
import cors from "cors";
import { webhookRouter } from "./routes/webhookRoutes.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/api/webhooks", webhookRouter);

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Generic fallback so unexpected errors return clean JSON instead of
  // leaking a stack trace to the client.
  app.use(
    (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error("Unhandled server error:", err);
      res.status(500).json({ verified: false, error: "server", message: "Internal server error." });
    },
  );

  return app;
}
