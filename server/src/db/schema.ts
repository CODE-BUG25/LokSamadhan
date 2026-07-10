import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Wards
// ---------------------------------------------------------------------------
export const wards = sqliteTable("wards", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  zone: text("zone").notNull(),
  population: integer("population").notNull(),
  riskLevel: text("risk_level", { enum: ["Low", "Moderate", "High", "Critical"] }).notNull(),
  riskScore: real("risk_score").notNull(), // 0-100
  centroidX: real("centroid_x").notNull(), // SVG map coords (0-600)
  centroidY: real("centroid_y").notNull(),
  polygon: text("polygon").notNull(), // SVG path "points" attribute
  summary: text("summary").notNull(),
});

// ---------------------------------------------------------------------------
// Groundwater readings (historical, from InSAR + piezometer fusion)
// ---------------------------------------------------------------------------
export const groundwaterReadings = sqliteTable("groundwater_readings", {
  id: text("id").primaryKey(),
  wardId: text("ward_id").notNull(),
  date: text("date").notNull(), // ISO date
  value: real("value").notNull(), // meters below ground level (depletion index)
});

// ---------------------------------------------------------------------------
// Groundwater predictions (ML model output with uncertainty bands)
// ---------------------------------------------------------------------------
export const groundwaterPredictions = sqliteTable("groundwater_predictions", {
  id: text("id").primaryKey(),
  wardId: text("ward_id").notNull(),
  date: text("date").notNull(),
  value: real("value").notNull(),
  lower: real("lower").notNull(),
  upper: real("upper").notNull(),
  modelVersion: text("model_version").notNull().default("aquasentinel-lgbm-v1"),
});

// ---------------------------------------------------------------------------
// Grievances (NagarVaani)
// ---------------------------------------------------------------------------
export const grievances = sqliteTable("grievances", {
  id: text("id").primaryKey(),
  text: text("text").notNull(),
  language: text("language").notNull(), // ISO 639-1 code
  translatedText: text("translated_text"),
  wardId: text("ward_id"),
  department: text("department"),
  category: text("category"),
  suggestedResponse: text("suggested_response"),
  confidence: real("confidence"),
  status: text("status", {
    enum: ["Received", "Classified", "Suggested Response", "Escalated", "Resolved"],
  })
    .notNull()
    .default("Received"),
  pipeline: text("pipeline", { mode: "json" }).$type<PipelineStep[]>(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export type PipelineStep = {
  step: "translate" | "classify" | "draft_response" | "route";
  output: string;
  confidence?: number;
  timestamp: string;
};

// ---------------------------------------------------------------------------
// Admin users (demo-only; API key auth for admin routes)
// ---------------------------------------------------------------------------
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role", { enum: ["admin", "official", "volunteer"] }).notNull(),
});

// ---------------------------------------------------------------------------
// Audit logs
// ---------------------------------------------------------------------------
export const auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  actor: text("actor").notNull(),
  action: text("action").notNull(),
  targetId: text("target_id"),
  createdAt: text("created_at").notNull(),
});

// ---------------------------------------------------------------------------
// Zod schemas (contracts) derived from the DB schema
// ---------------------------------------------------------------------------
export const insertGrievanceSchema = createInsertSchema(grievances, {
  text: z.string().min(3, "Complaint text must be at least 3 characters").max(4000),
  language: z.string().min(2).max(5),
}).pick({ text: true, language: true, wardId: true });

export const selectGrievanceSchema = createSelectSchema(grievances);

export const processGrievanceSchema = z.object({
  text: z.string().min(3).max(4000),
  language: z.string().min(2).max(5).default("en"),
  location: z
    .object({
      wardId: z.string().optional(),
    })
    .optional(),
});

export const updateGrievanceSchema = z.object({
  status: z.enum(["Received", "Classified", "Suggested Response", "Escalated", "Resolved"]).optional(),
  department: z.string().optional(),
  category: z.string().optional(),
});

export const selectWardSchema = createSelectSchema(wards);
