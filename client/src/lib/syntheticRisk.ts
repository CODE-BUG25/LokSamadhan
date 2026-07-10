// Deterministic hash so the same district always renders the same synthetic
// risk profile within a session (and across reloads) without needing a
// database row per district. This mirrors the same synthetic-but-consistent
// approach used for the 9 seeded demo wards, just computed on the fly.

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export type RiskLevel = "Low" | "Moderate" | "High" | "Critical";

export type DistrictRisk = {
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  groundwaterTrend: number; // meters/year decline, synthetic
  activeGrievances: number;
  resolutionRate: number; // %
};

export function getDistrictRisk(stateId: string, district: string): DistrictRisk {
  const seed = hashString(`${stateId}:${district}`);
  const riskScore = seed % 100;
  const riskLevel: RiskLevel = riskScore >= 80 ? "Critical" : riskScore >= 55 ? "High" : riskScore >= 30 ? "Moderate" : "Low";
  const groundwaterTrend = Number(((seed % 300) / 100).toFixed(2)); // 0.00 - 2.99 m/yr
  const activeGrievances = 20 + (seed % 480);
  const resolutionRate = 40 + (Math.floor(seed / 7) % 55);

  return { riskScore, riskLevel, groundwaterTrend, activeGrievances, resolutionRate };
}
