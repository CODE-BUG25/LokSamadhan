import { sqlite } from "./client.js";

export function runMigrations() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS wards (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      zone TEXT NOT NULL,
      population INTEGER NOT NULL,
      risk_level TEXT NOT NULL,
      risk_score REAL NOT NULL,
      centroid_x REAL NOT NULL,
      centroid_y REAL NOT NULL,
      polygon TEXT NOT NULL,
      summary TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS groundwater_readings (
      id TEXT PRIMARY KEY,
      ward_id TEXT NOT NULL,
      date TEXT NOT NULL,
      value REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS groundwater_predictions (
      id TEXT PRIMARY KEY,
      ward_id TEXT NOT NULL,
      date TEXT NOT NULL,
      value REAL NOT NULL,
      lower REAL NOT NULL,
      upper REAL NOT NULL,
      model_version TEXT NOT NULL DEFAULT 'aquasentinel-lgbm-v1'
    );

    CREATE TABLE IF NOT EXISTS grievances (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      language TEXT NOT NULL,
      translated_text TEXT,
      ward_id TEXT,
      department TEXT,
      category TEXT,
      suggested_response TEXT,
      confidence REAL,
      status TEXT NOT NULL DEFAULT 'Received',
      pipeline TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      target_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_readings_ward ON groundwater_readings(ward_id);
    CREATE INDEX IF NOT EXISTS idx_predictions_ward ON groundwater_predictions(ward_id);
    CREATE INDEX IF NOT EXISTS idx_grievances_status ON grievances(status);
    CREATE INDEX IF NOT EXISTS idx_grievances_ward ON grievances(ward_id);
  `);
}
