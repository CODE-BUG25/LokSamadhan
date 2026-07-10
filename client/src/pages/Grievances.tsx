import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { api, type Grievance } from "../lib/api";
import { GrievanceCard } from "../components/GrievanceCard";
import { PipelineVisualizer } from "../components/PipelineVisualizer";
import { LanguageToggle } from "../components/LanguageToggle";
import { Badge, Button, Card } from "../components/ui";
import { LANGUAGES } from "../lib/languages";

const STATUSES = ["Received", "Classified", "Suggested Response", "Escalated", "Resolved"] as const;

export function Grievances() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Grievance | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["grievances", page, status, q],
    queryFn: () => api.grievances({ page, pageSize: 9, status: status || undefined, q: q || undefined }),
  });

  async function updateStatus(id: string, next: Grievance["status"]) {
    await api.updateGrievance(id, { status: next });
    queryClient.invalidateQueries({ queryKey: ["grievances"] });
    setSelected((s) => (s ? { ...s, status: next } : s));
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <Badge>Grievances</Badge>
      <h1 className="mt-3 font-display text-3xl font-bold text-indigo-900">Grievance management</h1>
      <p className="mt-3 max-w-2xl text-indigo-600">
        Search, filter, and triage citizen complaints. Click a card to see the full pipeline trace and take action.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search complaint text..."
          aria-label="Search grievances"
          className="min-w-[240px] flex-1 rounded-lg border border-indigo-200 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="rounded-lg border border-indigo-200 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {isLoading && <p className="mt-8 text-indigo-400">Loading grievances…</p>}

      {data && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((g) => (
              <GrievanceCard key={g.id} grievance={g} onOpen={() => setSelected(g)} />
            ))}
          </div>
          {data.data.length === 0 && (
            <p className="mt-8 rounded-lg border border-dashed border-indigo-200 p-8 text-center text-indigo-400">
              No grievances match your filters.
            </p>
          )}

          <div className="mt-8 flex items-center justify-between text-sm text-indigo-600">
            <span>
              Page {data.pagination.page} of {Math.max(1, data.pagination.totalPages)} · {data.pagination.total} total
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button variant="ghost" disabled={page >= data.pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        </>
      )}

      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-indigo-900/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Grievance detail"
              className="fixed inset-y-0 right-0 z-50 w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.25 }}
            >
              <div className="flex items-center justify-between">
                <Badge tone={selected.status}>{selected.status}</Badge>
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Close detail panel"
                  className="rounded-full p-2 text-indigo-500 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
                >
                  ✕
                </button>
              </div>

              <h2 className="mt-4 font-display text-xl font-bold text-indigo-900">{selected.category ?? "Uncategorized"}</h2>
              <p className="text-sm text-indigo-500">{selected.department ?? "Unrouted"}</p>

              <div className="mt-5">
                <LanguageToggle
                  original={selected.text}
                  translated={selected.translatedText ?? selected.text}
                  languageLabel={LANGUAGES.find((l) => l.code === selected.language)?.label ?? selected.language}
                />
              </div>

              {selected.suggestedResponse && (
                <div className="mt-5 rounded-lg bg-saffron-50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-saffron-700">Suggested response</div>
                  <p className="mt-1 text-sm text-indigo-900">{selected.suggestedResponse}</p>
                </div>
              )}

              {selected.pipeline && (
                <div className="mt-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-indigo-400">Pipeline timeline</h3>
                  <div className="mt-3">
                    <PipelineVisualizer steps={selected.pipeline} />
                  </div>
                </div>
              )}

              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-indigo-400">Update status</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(selected.id, s)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selected.status === s
                          ? "border-indigo-700 bg-indigo-700 text-white"
                          : "border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
