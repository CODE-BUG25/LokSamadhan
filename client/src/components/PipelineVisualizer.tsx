import { motion, AnimatePresence } from "framer-motion";
import type { PipelineStep } from "../lib/api";

const STEP_LABELS: Record<PipelineStep["step"], string> = {
  translate: "Translate",
  classify: "Classify",
  draft_response: "Draft response",
  route: "Route",
};

const STEP_ICONS: Record<PipelineStep["step"], string> = {
  translate: "🌐",
  classify: "🏷️",
  draft_response: "✍️",
  route: "📮",
};

export function PipelineVisualizer({ steps, isRunning }: { steps: PipelineStep[]; isRunning?: boolean }) {
  return (
    <ol aria-label="NagarVaani pipeline progress" className="space-y-3">
      <AnimatePresence>
        {steps.map((step, i) => (
          <motion.li
            key={step.step + i}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: i * 0.08 }}
            className="flex items-start gap-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-lg shadow-sm" aria-hidden="true">
              {STEP_ICONS[step.step]}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-semibold text-indigo-800">{STEP_LABELS[step.step]}</span>
                {typeof step.confidence === "number" && (
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-indigo-600">
                    {Math.round(step.confidence * 100)}% confidence
                  </span>
                )}
                <span className="ml-auto text-xs text-indigo-400">
                  {new Date(step.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="mt-1 break-words text-sm text-indigo-700">{step.output}</p>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
      {isRunning && (
        <li className="flex items-center gap-3 rounded-xl border border-dashed border-indigo-200 p-4 text-sm text-indigo-400">
          <span className="h-2 w-2 animate-ping rounded-full bg-saffron-500" aria-hidden="true" />
          Processing next stage…
        </li>
      )}
    </ol>
  );
}
