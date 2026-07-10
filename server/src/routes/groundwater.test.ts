import { describe, it, expect, beforeAll } from "vitest";
import express from "express";
import request from "supertest";
import { groundwaterRouter } from "./groundwater.js";
import { errorHandler, notFoundHandler } from "../middleware/errorHandler.js";
import { runMigrations } from "../db/migrate.js";
import { db } from "../db/client.js";
import { wards, groundwaterReadings } from "../db/schema.js";
import { nanoid } from "nanoid";

function buildApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/groundwater", groundwaterRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

beforeAll(async () => {
  runMigrations();
  await db.insert(wards).values({
    id: "test-ward",
    name: "Test Ward",
    zone: "Test",
    population: 1000,
    riskLevel: "Low",
    riskScore: 10,
    centroidX: 0,
    centroidY: 0,
    polygon: "0,0 1,1",
    summary: "Test ward for integration tests.",
  }).onConflictDoNothing();
  await db.insert(groundwaterReadings).values({ id: nanoid(), wardId: "test-ward", date: "2024-01-01", value: 5 });
});

describe("GET /api/groundwater/wards/:id", () => {
  it("returns ward detail with readings and predictions (uncached first call)", async () => {
    const app = buildApp();
    const res = await request(app).get("/api/groundwater/wards/test-ward");
    expect(res.status).toBe(200);
    expect(res.body.ward.id).toBe("test-ward");
    expect(res.body.readings.length).toBeGreaterThan(0);
    expect(res.body._cached).toBe(false);
  });

  it("serves the second call from cache", async () => {
    const app = buildApp();
    const res = await request(app).get("/api/groundwater/wards/test-ward");
    expect(res.status).toBe(200);
    expect(res.body._cached).toBe(true);
  });

  it("404s for an unknown ward", async () => {
    const app = buildApp();
    const res = await request(app).get("/api/groundwater/wards/does-not-exist");
    expect(res.status).toBe(404);
  });
});
