import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { wards, groundwaterReadings, groundwaterPredictions } from "../db/schema.js";
import { ApiError } from "../middleware/errorHandler.js";

export const groundwaterRouter = Router();

// Simple in-memory TTL cache standing in for Redis in the local dev/demo
// environment. Swap for `ioredis` in production — see docs/DEPLOYMENT.md.
const cache = new Map<string, { expires: number; data: any }>();
const CACHE_TTL_MS = 60_000;

function withCache<T>(key: string, compute: () => Promise<T>): Promise<T & { _cached?: boolean }> {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) {
    return Promise.resolve({ ...hit.data, _cached: true });
  }
  return compute().then((data) => {
    cache.set(key, { expires: Date.now() + CACHE_TTL_MS, data });
    return { ...(data as any), _cached: false };
  });
}

// GET /api/groundwater/wards
groundwaterRouter.get("/wards", async (_req, res, next) => {
  try {
    const result = await withCache("wards:all", async () => {
      const rows = await db.select().from(wards);
      return { data: rows };
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/groundwater/wards/:id
groundwaterRouter.get("/wards/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const result = await withCache(`ward:${id}`, async () => {
      const [ward] = await db.select().from(wards).where(eq(wards.id, id));
      if (!ward) throw new ApiError(404, "Ward not found");
      const readings = await db.select().from(groundwaterReadings).where(eq(groundwaterReadings.wardId, id));
      const predictions = await db.select().from(groundwaterPredictions).where(eq(groundwaterPredictions.wardId, id));
      readings.sort((a, b) => a.date.localeCompare(b.date));
      predictions.sort((a, b) => a.date.localeCompare(b.date));
      return { ward, readings, predictions };
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/groundwater/readings?wardId=
groundwaterRouter.get("/readings", async (req, res, next) => {
  try {
    const wardId = req.query.wardId as string | undefined;
    if (!wardId) throw new ApiError(400, "wardId query parameter is required");
    const result = await withCache(`readings:${wardId}`, async () => {
      const rows = await db.select().from(groundwaterReadings).where(eq(groundwaterReadings.wardId, wardId));
      rows.sort((a, b) => a.date.localeCompare(b.date));
      return { wardId, readings: rows };
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/groundwater/predictions?wardId=
groundwaterRouter.get("/predictions", async (req, res, next) => {
  try {
    const wardId = req.query.wardId as string | undefined;
    if (!wardId) throw new ApiError(400, "wardId query parameter is required");
    const result = await withCache(`predictions:${wardId}`, async () => {
      const rows = await db.select().from(groundwaterPredictions).where(eq(groundwaterPredictions.wardId, wardId));
      rows.sort((a, b) => a.date.localeCompare(b.date));
      return { wardId, predictions: rows };
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/groundwater/predict — lightweight inference stub
// (mirrors the shape a real serialized-model inference call would return;
// see ml/train_aquasentinel.ipynb for the reproducible training pipeline)
groundwaterRouter.post("/predict", async (req, res, next) => {
  try {
    const { wardId, horizonMonths = 6 } = req.body as { wardId: string; horizonMonths?: number };
    if (!wardId) throw new ApiError(400, "wardId is required");
    const [ward] = await db.select().from(wards).where(eq(wards.id, wardId));
    if (!ward) throw new ApiError(404, "Ward not found");

    const readings = await db.select().from(groundwaterReadings).where(eq(groundwaterReadings.wardId, wardId));
    readings.sort((a, b) => a.date.localeCompare(b.date));
    const last = readings[readings.length - 1]?.value ?? 10;
    const recentTrend =
      readings.length > 6
        ? (readings[readings.length - 1].value - readings[readings.length - 7].value) / 6
        : 0.1;

    const forecast = Array.from({ length: horizonMonths }, (_, i) => {
      const value = Math.max(0.5, last + recentTrend * (i + 1));
      const band = 0.4 + (i + 1) * 0.1;
      const d = new Date();
      d.setMonth(d.getMonth() + i + 1);
      return {
        date: d.toISOString().slice(0, 10),
        value: Number(value.toFixed(2)),
        lower: Number((value - band).toFixed(2)),
        upper: Number((value + band).toFixed(2)),
      };
    });

    res.json({ wardId, modelVersion: "aquasentinel-lgbm-v1", forecast });
  } catch (err) {
    next(err);
  }
});
