import { Router } from "express";
import { nanoid } from "nanoid";
import { eq, desc, and, like } from "drizzle-orm";
import { db } from "../db/client.js";
import { grievances, insertGrievanceSchema, processGrievanceSchema, updateGrievanceSchema } from "../db/schema.js";
import { validateBody } from "../middleware/validate.js";
import { runPipeline } from "../pipeline/nagarvaani.js";
import { ApiError } from "../middleware/errorHandler.js";

export const grievancesRouter = Router();

// GET /api/grievances — list with pagination + filters
grievancesRouter.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 10));
    const status = req.query.status as string | undefined;
    const wardId = req.query.wardId as string | undefined;
    const search = req.query.q as string | undefined;

    const conditions = [];
    if (status) conditions.push(eq(grievances.status, status as any));
    if (wardId) conditions.push(eq(grievances.wardId, wardId));
    if (search) conditions.push(like(grievances.text, `%${search}%`));

    const where = conditions.length ? and(...conditions) : undefined;

    const rows = await db
      .select()
      .from(grievances)
      .where(where as any)
      .orderBy(desc(grievances.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const allMatching = await db.select().from(grievances).where(where as any);

    res.json({
      data: rows,
      pagination: { page, pageSize, total: allMatching.length, totalPages: Math.ceil(allMatching.length / pageSize) },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/grievances/process — run the NagarVaani pipeline (no persistence)
grievancesRouter.post("/process", validateBody(processGrievanceSchema), async (req, res, next) => {
  try {
    const { text, language } = req.body as { text: string; language: string };
    const result = runPipeline(text, language);
    res.json({
      id: nanoid(),
      classification: { department: result.department, category: result.category },
      suggestedResponse: result.suggestedResponse,
      confidence: result.confidence,
      translatedText: result.translatedText,
      pipeline: result.steps,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/grievances — create + auto-classify + persist
grievancesRouter.post("/", validateBody(insertGrievanceSchema), async (req, res, next) => {
  try {
    const { text, language, wardId } = req.body as { text: string; language: string; wardId?: string };
    const result = runPipeline(text, language);
    const now = new Date().toISOString();
    const row = {
      id: nanoid(),
      text,
      language,
      translatedText: result.translatedText,
      wardId: wardId ?? null,
      department: result.department,
      category: result.category,
      suggestedResponse: result.suggestedResponse,
      confidence: result.confidence,
      status: "Suggested Response" as const,
      pipeline: result.steps,
      createdAt: now,
      updatedAt: now,
    };
    await db.insert(grievances).values(row);
    res.status(201).json(row);
  } catch (err) {
    next(err);
  }
});

// GET /api/grievances/:id
grievancesRouter.get("/:id", async (req, res, next) => {
  try {
    const [row] = await db.select().from(grievances).where(eq(grievances.id, req.params.id));
    if (!row) throw new ApiError(404, "Grievance not found");
    res.json(row);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/grievances/:id
grievancesRouter.patch("/:id", validateBody(updateGrievanceSchema), async (req, res, next) => {
  try {
    const [existing] = await db.select().from(grievances).where(eq(grievances.id, req.params.id));
    if (!existing) throw new ApiError(404, "Grievance not found");
    await db
      .update(grievances)
      .set({ ...req.body, updatedAt: new Date().toISOString() })
      .where(eq(grievances.id, req.params.id));
    const [updated] = await db.select().from(grievances).where(eq(grievances.id, req.params.id));
    res.json(updated);
  } catch (err) {
    next(err);
  }
});
