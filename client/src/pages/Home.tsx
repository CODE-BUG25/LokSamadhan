import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../lib/api";
import { HeroBanner } from "../components/HeroBanner";
import { Card, Button, Badge } from "../components/ui";

const FEATURES = [
  {
    title: "NagarVaani — speak or type",
    desc: "Citizens submit complaints by voice or text in 12 languages. The pipeline translates, classifies, drafts a response, and routes it — and voice complaints register themselves automatically.",
    to: "/nagarvaani",
    cta: "Try the voice demo",
    icon: "🎙️",
  },
  {
    title: "AquaSentinel groundwater risk",
    desc: "InSAR-derived subsidence signals, fused with piezometer readings, feed an ML model that forecasts ward-level groundwater risk 12 months out.",
    to: "/aquasentinel",
    cta: "View the map",
    icon: "💧",
  },
  {
    title: "National coverage — 28 states",
    desc: "Every state and its major districts, explorable today with a consistent risk model — the same pattern used for the fully-modeled demo city, ready for real sensor data.",
    to: "/coverage",
    cta: "Explore all states",
    icon: "🗺️",
  },
  {
    title: "Research hub",
    desc: "Reproducible notebooks, evaluation metrics, and downloadable datasets for researchers who want to verify or extend the models.",
    to: "/research",
    cta: "Explore methodology",
    icon: "📊",
  },
];

const PERSONAS = [
  { name: "City Official", detail: "Gets ward risk summaries and recommended interventions at a glance." },
  { name: "Researcher", detail: "Gets reproducible ML notebooks, raw exports, and evaluation metrics." },
  { name: "Civic Tech Volunteer", detail: "Triages grievances, reviews translations, and escalates urgent cases." },
  { name: "Developer", detail: "Gets a typed API, OpenAPI-style contracts, and a fast local dev loop." },
];

export function Home() {
  const { data: stats } = useQuery({ queryKey: ["stats"], queryFn: api.stats });

  return (
    <div>
      <HeroBanner stats={stats} />

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-indigo-900 md:text-3xl">Two systems, one civic loop</h2>
          <p className="mt-3 text-indigo-600">
            LokSaarthi closes the loop between what citizens report and what the ground itself is telling us —
            so response and prevention happen from the same platform.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
            >
              <Card className="flex h-full flex-col">
                <div className="text-3xl" aria-hidden="true">{f.icon}</div>
                <h3 className="mt-3 font-display text-lg font-semibold text-indigo-900">{f.title}</h3>
                <p className="mt-2 flex-1 text-sm text-indigo-600">{f.desc}</p>
                <Link to={f.to} className="mt-4">
                  <Button variant="ghost" className="w-full">{f.cta}</Button>
                </Link>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="bg-indigo-50/60 py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-indigo-900 md:text-3xl">Built for the people who run cities</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PERSONAS.map((p) => (
              <Card key={p.name}>
                <Badge>{p.name}</Badge>
                <p className="mt-3 text-sm text-indigo-700">{p.detail}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <Card className="flex flex-col items-start justify-between gap-6 bg-gradient-to-br from-indigo-700 to-indigo-900 p-10 text-white md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold">Ready to see it in action?</h2>
            <p className="mt-2 max-w-lg text-indigo-100">
              Paste a grievance in any of 12 languages and watch the pipeline classify, draft, and route it in real time.
            </p>
          </div>
          <Link to="/nagarvaani">
            <Button variant="primary">Try the grievance demo</Button>
          </Link>
        </Card>
      </section>
    </div>
  );
}
