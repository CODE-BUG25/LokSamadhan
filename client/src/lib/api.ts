const BASE = "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed: ${res.status}`);
  }
  return res.json();
}

// ---- Types --------------------------------------------------------------
export type PipelineStep = {
  step: "translate" | "classify" | "draft_response" | "route";
  output: string;
  confidence?: number;
  timestamp: string;
};

export type Grievance = {
  id: string;
  text: string;
  language: string;
  translatedText: string | null;
  wardId: string | null;
  department: string | null;
  category: string | null;
  suggestedResponse: string | null;
  confidence: number | null;
  status: "Received" | "Classified" | "Suggested Response" | "Escalated" | "Resolved";
  pipeline: PipelineStep[] | null;
  createdAt: string;
  updatedAt: string;
};

export type Ward = {
  id: string;
  name: string;
  zone: string;
  population: number;
  riskLevel: "Low" | "Moderate" | "High" | "Critical";
  riskScore: number;
  centroidX: number;
  centroidY: number;
  polygon: string;
  summary: string;
};

export type Reading = { id: string; wardId: string; date: string; value: number };
export type Prediction = { id: string; wardId: string; date: string; value: number; lower: number; upper: number; modelVersion: string };

export type PlatformStats = {
  totalWards: number;
  criticalWards: number;
  totalGrievances: number;
  resolvedGrievances: number;
  resolutionRate: number;
  languagesSupported: number;
  avgClassificationConfidence: number;
};

// ---- API calls ------------------------------------------------------------
export const api = {
  health: () => request<{ status: string }>("/health"),

  stats: () => request<PlatformStats>("/stats/platform"),

  wards: () => request<{ data: Ward[] }>("/groundwater/wards"),

  wardDetail: (id: string) =>
    request<{ ward: Ward; readings: Reading[]; predictions: Prediction[] }>(`/groundwater/wards/${id}`),

  grievances: (params: { page?: number; pageSize?: number; status?: string; wardId?: string; q?: string } = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][]
    ).toString();
    return request<{ data: Grievance[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } }>(
      `/grievances${qs ? `?${qs}` : ""}`
    );
  },

  processGrievance: (text: string, language: string) =>
    request<{
      id: string;
      classification: { department: string; category: string };
      suggestedResponse: string;
      confidence: number;
      translatedText: string;
      pipeline: PipelineStep[];
    }>("/grievances/process", { method: "POST", body: JSON.stringify({ text, language }) }),

  createGrievance: (text: string, language: string, wardId?: string) =>
    request<Grievance>("/grievances", { method: "POST", body: JSON.stringify({ text, language, wardId }) }),

  updateGrievance: (id: string, patch: Partial<Pick<Grievance, "status" | "department" | "category">>) =>
    request<Grievance>(`/grievances/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
};
