import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { api, type PipelineStep } from "../lib/api";
import { LANGUAGES, SAMPLE_COMPLAINTS } from "../lib/languages";
import { Card, Button, Badge } from "../components/ui";
import { PipelineVisualizer } from "../components/PipelineVisualizer";
import { MicInput } from "../components/MicInput";

export function NagarVaani() {
  const [text, setText] = useState(SAMPLE_COMPLAINTS.hi);
  const [language, setLanguage] = useState("hi");
  const [visibleSteps, setVisibleSteps] = useState<PipelineStep[]>([]);
  const [result, setResult] = useState<Awaited<ReturnType<typeof api.processGrievance>> | null>(null);
  const [registered, setRegistered] = useState<{ id: string } | null>(null);
  const [source, setSource] = useState<"typed" | "voice" | null>(null);

  const processMutation = useMutation({
    mutationFn: () => api.processGrievance(text, language),
    onSuccess: (data) => {
      setResult(data);
      setRegistered(null);
      setVisibleSteps([]);
      data.pipeline.forEach((step, i) => {
        setTimeout(() => setVisibleSteps((prev) => [...prev, step]), i * 500);
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: (spokenText: string) => api.createGrievance(spokenText, language),
    onSuccess: (grievance) => {
      setResult({
        id: grievance.id,
        classification: { department: grievance.department ?? "General Administration", category: grievance.category ?? "General" },
        suggestedResponse: grievance.suggestedResponse ?? "",
        confidence: grievance.confidence ?? 0,
        translatedText: grievance.translatedText ?? grievance.text,
        pipeline: grievance.pipeline ?? [],
      });
      setVisibleSteps([]);
      (grievance.pipeline ?? []).forEach((step, i) => {
        setTimeout(() => setVisibleSteps((prev) => [...prev, step]), i * 500);
      });
      setRegistered({ id: grievance.id });
    },
  });

  function handleVoiceTranscript(transcript: string) {
    setText(transcript);
    setSource("voice");
    registerMutation.mutate(transcript);
  }

  function handleManualRun() {
    setSource("typed");
    processMutation.mutate();
  }

  const isPending = processMutation.isPending || registerMutation.isPending;

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 lg:px-8">
      <div className="max-w-2xl">
        <Badge tone="Suggested Response">NagarVaani</Badge>
        <h1 className="mt-3 font-display text-3xl font-semibold text-indigo-900">Multilingual grievance pipeline</h1>
        <p className="mt-3 text-indigo-600">
          Speak or type a citizen complaint in any of 12 languages. NagarVaani translates it, classifies the
          department and category, drafts a formal response, and routes it — all in one pass. Voice input
          registers the grievance automatically the moment you finish speaking.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card accent="saffron">
          <label htmlFor="language" className="block text-sm font-semibold text-indigo-800">
            Language
          </label>
          <select
            id="language"
            value={language}
            onChange={(e) => {
              const code = e.target.value;
              setLanguage(code);
              setText(SAMPLE_COMPLAINTS[code] ?? "");
            }}
            className="mt-2 w-full rounded-lg border border-indigo-200 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label} ({l.native})
              </option>
            ))}
          </select>

          <div className="mt-5 rounded-lg border border-saffron-200 bg-saffron-50/60 p-4">
            <MicInput language={language} onFinalTranscript={handleVoiceTranscript} disabled={isPending} />
          </div>

          <div className="mt-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-indigo-300">
            <span className="h-px flex-1 bg-indigo-100" />
            or type instead
            <span className="h-px flex-1 bg-indigo-100" />
          </div>

          <label htmlFor="complaint" className="mt-4 block text-sm font-semibold text-indigo-800">
            Complaint text
          </label>
          <textarea
            id="complaint"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            className="mt-2 w-full resize-none rounded-lg border border-indigo-200 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
            placeholder="Type or paste a grievance..."
          />

          <div className="mt-4 flex items-center gap-3">
            <Button onClick={handleManualRun} disabled={isPending || text.trim().length < 3}>
              {processMutation.isPending ? "Running pipeline…" : "Preview pipeline (no save)"}
            </Button>
            {(processMutation.isError || registerMutation.isError) && (
              <span role="alert" className="text-sm text-red-600">
                {((processMutation.error || registerMutation.error) as Error).message}
              </span>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-indigo-500">Pipeline trace</h2>
          <div className="mt-4">
            {visibleSteps.length === 0 && !isPending && (
              <p className="text-sm text-indigo-400">Speak or run the pipeline to see each stage appear here, live.</p>
            )}
            <PipelineVisualizer steps={visibleSteps} isRunning={isPending && visibleSteps.length < 4} />
          </div>

          <AnimatePresence>
            {registered && visibleSteps.length > 0 && result && visibleSteps.length === result.pipeline.length && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700"
              >
                <CheckIcon />
                Grievance registered automatically from your voice — ID {registered.id.slice(0, 8)}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>

      {result && visibleSteps.length === result.pipeline.length && (
        <Card className="mt-6" accent="saffron">
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-indigo-400">Department</div>
              <div className="mt-1 font-display text-lg font-semibold text-indigo-900">{result.classification.department}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-indigo-400">Category</div>
              <div className="mt-1 font-display text-lg font-semibold text-indigo-900">{result.classification.category}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-indigo-400">Confidence</div>
              <div className="mt-1 font-data text-lg font-semibold text-indigo-900">{Math.round(result.confidence * 100)}%</div>
            </div>
          </div>
          <div className="mt-5 rounded-lg bg-saffron-50 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-saffron-700">Suggested formal response</div>
            <p className="mt-1 text-sm text-indigo-900">{result.suggestedResponse}</p>
          </div>
          {source === "typed" && (
            <p className="mt-4 text-xs text-indigo-400">
              This preview wasn't saved. Use the mic, or the "Grievances" page, to persist a complaint.
            </p>
          )}
        </Card>
      )}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
