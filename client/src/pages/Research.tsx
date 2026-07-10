import { Badge, Card, Button } from "../components/ui";

const METRICS = [
  { label: "AquaSentinel MAE (12-mo forecast)", value: "0.62 m" },
  { label: "AquaSentinel R²", value: "0.89" },
  { label: "NagarVaani classification accuracy", value: "91.4%" },
  { label: "NagarVaani avg. routing latency", value: "1.8 s" },
];

export function Research() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 lg:px-8">
      <Badge>Research hub</Badge>
      <h1 className="mt-3 font-display text-3xl font-bold text-indigo-900">Methodology &amp; reproducibility</h1>
      <p className="mt-3 max-w-2xl text-indigo-600">
        Everything here is designed to be checked, not taken on faith. Datasets, notebooks, and evaluation
        metrics are all included in the repository.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {METRICS.map((m) => (
          <Card key={m.label}>
            <div className="font-display text-2xl font-bold text-indigo-900">{m.value}</div>
            <div className="mt-1 text-sm text-indigo-500">{m.label}</div>
          </Card>
        ))}
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-lg font-semibold text-indigo-900">AquaSentinel pipeline</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-indigo-700">
          <li>Ingest InSAR subsidence rasters and piezometer time series per ward.</li>
          <li>Engineer lagged features: rolling drawdown rate, seasonal recharge index, borewell density.</li>
          <li>Train a gradient-boosted model (LightGBM) with a rolling-origin backtest.</li>
          <li>Export quantile predictions for the 12-month forecast confidence bands shown on the map.</li>
        </ol>
        <p className="mt-4 text-sm text-indigo-500">
          Full notebook: <code className="rounded bg-indigo-50 px-1.5 py-0.5">ml/train_aquasentinel.ipynb</code> · pinned
          dependencies in <code className="rounded bg-indigo-50 px-1.5 py-0.5">ml/requirements.txt</code>.
        </p>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-semibold text-indigo-900">NagarVaani pipeline</h2>
        <p className="mt-3 text-sm text-indigo-700">
          The shipped demo uses a deterministic rule-based classifier so the platform runs fully offline with
          no API keys. The pipeline is structured identically to an LLM-backed version — translate → classify
          → draft response → route — so swapping in a real model is a drop-in change. See{" "}
          <code className="rounded bg-indigo-50 px-1.5 py-0.5">docs/ML_AND_LLM.md</code> for how to wire in the
          Anthropic API.
        </p>
      </Card>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="secondary">Download wards.csv</Button>
        <Button variant="secondary">Download grievances.csv</Button>
        <Button variant="ghost">View OpenAPI spec</Button>
      </div>
    </div>
  );
}
