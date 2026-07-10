import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { INDIAN_STATES, REGIONS, type StateRegion } from "../lib/statesData";
import { getDistrictRisk } from "../lib/syntheticRisk";
import { Badge, Card, StatNumber } from "../components/ui";

export function Coverage() {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<StateRegion | "All">("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return INDIAN_STATES.filter((s) => {
      const matchesRegion = region === "All" || s.region === region;
      const matchesSearch =
        !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.districts.some((d) => d.toLowerCase().includes(search.toLowerCase()));
      return matchesRegion && matchesSearch;
    });
  }, [search, region]);

  const totalDistricts = INDIAN_STATES.reduce((sum, s) => sum + s.districts.length, 0);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <Badge tone="Low">National Coverage</Badge>
      <h1 className="mt-3 font-display text-3xl font-semibold text-indigo-900">All 28 states, one platform</h1>
      <p className="mt-3 max-w-2xl text-indigo-600">
        LokSaarthi's architecture scales beyond a single city. Explore every state and its major districts
        below — each shows a synthetic risk profile computed the same way the demo city's 9 wards are, so the
        pattern is consistent even before real district-level sensor data is connected.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card><StatNumber value="28" label="States" tone="indigo" /></Card>
        <Card><StatNumber value={String(totalDistricts)} label="Major districts" tone="aquifer" /></Card>
        <Card><StatNumber value="6" label="Regions" tone="saffron" /></Card>
        <Card><StatNumber value="12" label="Languages" tone="indigo" /></Card>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search a state or district..."
          aria-label="Search states and districts"
          className="min-w-[240px] flex-1 rounded-lg border border-indigo-200 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
        />
        <div className="flex flex-wrap gap-2">
          {(["All", ...REGIONS] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                region === r ? "border-indigo-700 bg-indigo-700 text-white" : "border-indigo-200 text-indigo-700 hover:bg-indigo-50"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((state) => {
          const isOpen = expanded === state.id;
          return (
            <Card key={state.id} className="flex flex-col">
              <button
                onClick={() => setExpanded(isOpen ? null : state.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
              >
                <div>
                  <div className="font-display text-lg font-semibold text-indigo-900">{state.name}</div>
                  <div className="text-xs text-indigo-400">{state.region} · Capital: {state.capital} · {state.districts.length} districts</div>
                </div>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} className="text-indigo-400" aria-hidden="true">
                  <ChevronIcon />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <ul className="mt-4 space-y-2 border-t border-indigo-100 pt-4">
                      {state.districts.map((d) => {
                        const risk = getDistrictRisk(state.id, d);
                        return (
                          <li key={d} className="flex items-center justify-between gap-2 text-sm">
                            <span className="text-indigo-800">{d}</span>
                            <div className="flex items-center gap-2">
                              <span className="font-data text-xs text-indigo-400">{risk.activeGrievances} active</span>
                              <Badge tone={risk.riskLevel}>{risk.riskLevel}</Badge>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-8 rounded-lg border border-dashed border-indigo-200 p-8 text-center text-indigo-400">
          No states match your search.
        </p>
      )}

      <p className="mt-8 text-xs text-indigo-400">
        District risk scores shown here are synthetic placeholders generated deterministically per district
        (see <code className="rounded bg-indigo-50 px-1.5 py-0.5">client/src/lib/syntheticRisk.ts</code>) —
        the same pattern used for the 9 fully-modeled demo wards, ready to be replaced with real InSAR +
        piezometer data per district.
      </p>
    </div>
  );
}

function ChevronIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
