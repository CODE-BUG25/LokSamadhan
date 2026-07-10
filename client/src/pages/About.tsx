import { Badge, Card } from "../components/ui";

export function About() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 lg:px-8">
      <Badge>About</Badge>
      <h1 className="mt-3 font-display text-3xl font-bold text-indigo-900">About LokSaarthi</h1>
      <p className="mt-4 text-indigo-700">
        LokSaarthi ("people's charioteer") is a civic research platform built to close the loop between what
        citizens report and what environmental sensors detect — so cities can move from signal to action
        faster.
      </p>

      <Card className="mt-8">
        <h2 className="font-display text-lg font-semibold text-indigo-900">Mission</h2>
        <p className="mt-2 text-sm text-indigo-700">
          Empower city officials, researchers, and civic technologists with actionable insights and automated
          assistance to resolve citizen grievances and anticipate groundwater risk.
        </p>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-semibold text-indigo-900">Privacy notice</h2>
        <p className="mt-2 text-sm text-indigo-700">
          This deployment runs entirely on seeded, synthetic demo data — 9 illustrative wards and 12 sample
          multilingual grievances. No real citizen data is collected, stored, or transmitted. Complaint text
          submitted in the NagarVaani demo is processed in-memory for the pipeline preview and is only
          persisted if you explicitly use the "create" endpoint.
        </p>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-semibold text-indigo-900">Open source</h2>
        <p className="mt-2 text-sm text-indigo-700">
          LokSaarthi is released under the MIT License. Contributions are welcome — see{" "}
          <code className="rounded bg-indigo-50 px-1.5 py-0.5">CONTRIBUTING.md</code> in the repository.
        </p>
      </Card>
    </div>
  );
}
