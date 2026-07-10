import { motion } from "framer-motion";
import type { Grievance } from "../lib/api";
import { LANGUAGES } from "../lib/languages";
import { Badge } from "./ui";

export function GrievanceCard({ grievance, onOpen }: { grievance: Grievance; onOpen: () => void }) {
  const lang = LANGUAGES.find((l) => l.code === grievance.language);
  return (
    <motion.button
      layout
      onClick={onOpen}
      className="w-full rounded-xl2 border border-indigo-100 bg-white p-5 text-left shadow-card transition-shadow hover:shadow-card-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-500">
          <span className="rounded bg-indigo-50 px-2 py-0.5" aria-label={`Language: ${lang?.label ?? grievance.language}`}>
            {lang?.native ?? grievance.language}
          </span>
          {grievance.category && <span className="text-indigo-300">•</span>}
          {grievance.category && <span>{grievance.category}</span>}
        </div>
        <Badge tone={grievance.status}>{grievance.status}</Badge>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-indigo-900">{grievance.translatedText || grievance.text}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-indigo-400">
        <span>{grievance.department ?? "Unrouted"}</span>
        <span>{new Date(grievance.createdAt).toLocaleDateString()}</span>
      </div>
    </motion.button>
  );
}
