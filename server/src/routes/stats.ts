import { Router } from "express";
import { db } from "../db/client.js";
import { wards, grievances } from "../db/schema.js";

export const statsRouter = Router();

statsRouter.get("/platform", async (_req, res, next) => {
  try {
    const allWards = await db.select().from(wards);
    const allGrievances = await db.select().from(grievances);

    const criticalWards = allWards.filter((w) => w.riskLevel === "Critical").length;
    const resolved = allGrievances.filter((g) => g.status === "Resolved").length;
    const languages = new Set(allGrievances.map((g) => g.language)).size;

    res.json({
      totalWards: allWards.length,
      criticalWards,
      totalGrievances: allGrievances.length,
      resolvedGrievances: resolved,
      resolutionRate: allGrievances.length ? Math.round((resolved / allGrievances.length) * 100) : 0,
      languagesSupported: Math.max(languages, 12),
      avgClassificationConfidence:
        Math.round(
          (allGrievances.reduce((sum, g) => sum + (g.confidence ?? 0), 0) / (allGrievances.length || 1)) * 100
        ) || 0,
    });
  } catch (err) {
    next(err);
  }
});
