import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { MapView } from "../components/MapView";
import { Badge, Card } from "../components/ui";

export function AquaSentinel() {
  const { data, isLoading } = useQuery({ queryKey: ["wards"], queryFn: api.wards });

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <Badge>AquaSentinel</Badge>
      <h1 className="mt-3 font-display text-3xl font-bold text-indigo-900">Ward groundwater risk map</h1>
      <p className="mt-3 max-w-2xl text-indigo-600">
        InSAR-derived land subsidence fused with piezometer readings feeds an ML model forecasting groundwater
        depletion risk. Click a ward to see its timeseries and 12-month forecast.
      </p>

      {isLoading && <p className="mt-8 text-indigo-400">Loading ward data…</p>}

      {data && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr,1fr]">
          <Card>
            <MapView wards={data.data} />
          </Card>

          <div className="space-y-3">
            {[...data.data]
              .sort((a, b) => b.riskScore - a.riskScore)
              .map((w) => (
                <Link key={w.id} to={`/aquasentinel/${w.id}`}>
                  <Card className="flex items-center justify-between">
                    <div>
                      <div className="font-display font-semibold text-indigo-900">{w.name}</div>
                      <div className="text-xs text-indigo-500">{w.zone} zone · {w.population.toLocaleString()} residents</div>
                    </div>
                    <Badge tone={w.riskLevel}>{w.riskLevel} · {w.riskScore}</Badge>
                  </Card>
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
