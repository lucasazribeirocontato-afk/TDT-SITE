import express, { type Express } from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "./routers";
import { createContext } from "./_core/context";
import { registerOAuthRoutes } from "./_core/oauth";
import { publicPlatformScript } from "./_core/publicConfig";

function requireDiscordSecret(req: express.Request, res: express.Response, next: express.NextFunction) {
  const expected = process.env.TDT_DISCORD_API_SECRET;
  if (!expected) {
    res.status(503).json({ error: "Discord integration is not configured" });
    return;
  }
  const received = req.header("x-tdt-discord-secret");
  if (!received || received !== expected) {
    res.status(401).json({ error: "Unauthorized Discord integration request" });
    return;
  }
  next();
}

export function createApiApp(): Express {
  const app = express();

  app.use(express.json({ limit: "5mb" }));
  app.use(express.urlencoded({ limit: "5mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });

  registerOAuthRoutes(app);
  app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));

  // The bot can be connected after the production secret is configured.
  // These endpoints intentionally fail closed when the secret is absent.
  app.get("/api/discord/summary", requireDiscordSecret, (_req, res) => {
    res.json({ status: "ready", modules: ["tickets", "metas", "membros", "cofre", "ausencias"] });
  });
  app.post("/api/discord/events", requireDiscordSecret, (req, res) => {
    const event = typeof req.body?.type === "string" ? req.body.type : "unknown";
    console.info(`[Discord] Event received: ${event}`);
    res.status(202).json({ accepted: true });
  });

  return app;
}
