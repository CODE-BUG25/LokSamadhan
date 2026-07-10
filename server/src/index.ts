import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { runMigrations } from "./db/migrate.js";
import { grievancesRouter } from "./routes/grievances.js";
import { groundwaterRouter } from "./routes/groundwater.js";
import { statsRouter } from "./routes/stats.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

runMigrations();

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

const publicLimiter = rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false });
app.use("/api", publicLimiter);

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "loksaarthi-api", time: new Date().toISOString() }));

app.use("/api/grievances", grievancesRouter);
app.use("/api/groundwater", groundwaterRouter);
app.use("/api/stats", statsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🟢 LokSaarthi API listening on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});
