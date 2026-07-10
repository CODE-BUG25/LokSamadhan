import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { TimeseriesChart } from "../components/TimeseriesChart";
import { Badge, Card, Button } from "../components/ui";

const INTERVENTIONS: Record<string, string[]> = {
  Critical: [
    "Impose an immediate moratorium on new borewell permits.",
    "Deploy emergency water tankers to affected residential blocks.",
    "Fast-track recharge-well construction in the highest-drawdown pockets.",
  ],
  High: [
    "Tighten borewell permitting and require metered extraction.",
    "Launch a rainwater harvesting subsidy for households and RWAs.",
    "Schedule quarterly piezometer audits instead of annual.",
  ],
  Moderate: [
    "Expand check-dam and percolation pond coverage on the recharge zone.",
    "Run a public awareness campaign on water conservation.",
  ],
  Low: [
    "Maintain current recharge infrastructure.",
    "Continue routine seasonal monitoring.",
  ],
};

export function WardDetail() {
  const { id = "" } = useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ["ward", id],
    queryFn: () => api.wardDetail(id),
  });

  if (isLoading) return <div className="mx-auto max-w-5xl px-5 py-12 text-indigo-400 lg:px-8">Loading ward detail…</div>;
  if (error || !data) return <div className="mx-auto max-w-5xl px-5 py-12 text-red-600 lg:px-8">Could not load this ward.</div>;

  const { ward, readings, predictions } = data;

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 lg:px-8">
      <Link to="/aquasentinel" className="text-sm font-medium text-indigo-500 hover:text-indigo-700">← Back to map</Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-indigo-900">{ward.name}</h1>
          <p className="mt-1 text-indigo-500">{ward.zone} zone · {ward.population.toLocaleString()} residents</p>
        </div>
        <Badge tone={ward.riskLevel}>{ward.riskLevel} risk · score {ward.riskScore}</Badge>
      </div>

      <p className="mt-4 max-w-2xl text-indigo-600">{ward.summary}</p>

      <Card className="mt-8">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-indigo-500">
          Groundwater depletion — history &amp; 12-month forecast
        </h2>
        <div className="mt-4">
          <TimeseriesChart readings={readings} predictions={predictions} />
        </div>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-indigo-500">Recommended interventions</h2>
        <ul className="mt-3 space-y-2">
          {(INTERVENTIONS[ward.riskLevel] ?? INTERVENTIONS.Low).map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-indigo-800">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron-500" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <Link to="/grievances">
            <Button variant="ghost">View related grievances in this ward</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
