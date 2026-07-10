import { describe, it, expect, beforeAll } from "vitest";
import express from "express";
import request from "supertest";
import { grievancesRouter } from "./grievances.js";
import { errorHandler, notFoundHandler } from "../middleware/errorHandler.js";
import { runMigrations } from "../db/migrate.js";

function buildApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/grievances", grievancesRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

beforeAll(() => {
  runMigrations();
});

describe("POST /api/grievances/process", () => {
  it("returns a classification, confidence, and pipeline trace", async () => {
    const app = buildApp();
    const res = await request(app)
      .post("/api/grievances/process")
      .send({ text: "The street light near my house is broken.", language: "en" });

    expect(res.status).toBe(200);
    expect(res.body.classification.department).toBe("Public Works");
    expect(res.body.classification.category).toBe("Street Light");
    expect(res.body.pipeline).toHaveLength(4);
    expect(res.body.confidence).toBeGreaterThan(0);
  });

  it("rejects complaint text shorter than 3 characters", async () => {
    const app = buildApp();
    const res = await request(app).post("/api/grievances/process").send({ text: "hi", language: "en" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("ValidationError");
  });
});

describe("POST /api/grievances", () => {
  it("creates and persists a grievance with auto-classification", async () => {
    const app = buildApp();
    const res = await request(app)
      .post("/api/grievances")
      .send({ text: "There is garbage piling up near the market.", language: "en", wardId: "ward-1" });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("Suggested Response");
    expect(res.body.category).toBe("Sanitation");

    const getRes = await request(app).get(`/api/grievances/${res.body.id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.id).toBe(res.body.id);
  });
});
