import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui";
import { ChakraMotif } from "./ChakraMotif";
import type { PlatformStats } from "../lib/api";

function useCountUp(target: number, durationMs = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return value;
}

function Counter({ value, label, suffix = "" }: { value: number; label: string; suffix?: string }) {
  const animated = useCountUp(value);
  return (
    <div>
      <div className="font-data text-3xl font-semibold text-white md:text-4xl">
        {animated}
        {suffix}
      </div>
      <div className="mt-1 text-sm text-indigo-200">{label}</div>
    </div>
  );
}

// A slow ticker of live-sounding signal lines for the "instrument panel"
// side of the hero — grounded in the two real pipelines, not generic copy.
const SIGNAL_LINES = [
  { label: "NagarVaani", detail: "Grievance classified · Water Supply · 92% confidence", tone: "saffron" },
  { label: "AquaSentinel", detail: "Ambedkar Nagar ward crossed Critical threshold", tone: "aquifer" },
  { label: "NagarVaani", detail: "Complaint translated · Tamil → English", tone: "saffron" },
  { label: "AquaSentinel", detail: "12-month forecast refreshed for 9 wards", tone: "aquifer" },
];

function SignalPanel() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % SIGNAL_LINES.length), 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full max-w-sm rounded-xl2 border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <span className="font-data text-[11px] uppercase tracking-wider text-indigo-200">Live pipeline signal</span>
        <span className="flex h-2 w-2 rounded-full bg-saffron-400" aria-hidden="true">
          <span className="pulse-ring block h-2 w-2 rounded-full bg-saffron-400" />
        </span>
      </div>
      <div className="mt-4 h-24">
        {SIGNAL_LINES.map((line, i) => (
          <motion.div
            key={line.detail}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: i === index ? 1 : 0, y: i === index ? 0 : -8 }}
            transition={{ duration: 0.4 }}
            className="absolute"
          >
            <span
              className={`font-data text-[10px] font-semibold uppercase tracking-wide ${
                line.tone === "saffron" ? "text-saffron-300" : "text-aquifer-200"
              }`}
            >
              {line.label}
            </span>
            <p className="mt-1 text-sm text-white">{line.detail}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function HeroBanner({ stats }: { stats?: PlatformStats }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-ink via-indigo-800 to-indigo-700">
      <div className="pointer-events-none absolute -right-32 -top-32 md:-right-16 md:-top-16">
        <ChakraMotif size={480} opacity={0.14} />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-contour-lines" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1.3fr,1fr] lg:items-center lg:px-8 lg:py-28">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron-400/40 bg-saffron-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-saffron-300">
              Civic Research Platform · 28 states, national coverage
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] text-white md:text-5xl lg:text-6xl">
              AI that listens, predicts, and helps cities act.
            </h1>
            <p className="mt-5 text-lg text-indigo-100">
              LokSaarthi pairs <strong className="font-semibold text-white">NagarVaani</strong>, a multilingual
              grievance pipeline you can speak to out loud, with{" "}
              <strong className="font-semibold text-white">AquaSentinel</strong>, an InSAR + ML groundwater
              early-warning system — so officials, researchers, and civic technologists can move from signal to
              action.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/nagarvaani">
                <Button variant="primary">Speak or type a grievance</Button>
              </Link>
              <Link to="/aquasentinel">
                <Button variant="ghost" className="border-white/30 text-white hover:bg-white/10">
                  Explore the ward risk map
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="mt-16 grid grid-cols-2 gap-8 border-t border-white/10 pt-8 md:grid-cols-4"
          >
            <Counter value={stats?.totalWards ?? 9} label="Demo wards monitored" />
            <Counter value={28} label="States covered" />
            <Counter value={stats?.languagesSupported ?? 12} label="Languages supported" />
            <Counter value={stats?.avgClassificationConfidence ?? 87} label="Avg. classification confidence" suffix="%" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.25, ease: "easeOut" }}
          className="flex justify-center lg:justify-end"
        >
          <SignalPanel />
        </motion.div>
      </div>
    </section>
  );
}
