import { useState } from "react";

export function LanguageToggle({ original, translated, languageLabel }: { original: string; translated: string; languageLabel: string }) {
  const [showOriginal, setShowOriginal] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-400">
          {showOriginal ? `Original (${languageLabel})` : "English translation"}
        </span>
        <button
          type="button"
          onClick={() => setShowOriginal((v) => !v)}
          className="rounded-full border border-indigo-200 px-3 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500"
          aria-pressed={showOriginal}
        >
          Show {showOriginal ? "translation" : "original"}
        </button>
      </div>
      <p className="mt-2 rounded-lg bg-indigo-50/60 p-3 text-sm text-indigo-900" lang={showOriginal ? undefined : "en"}>
        {showOriginal ? original : translated}
      </p>
    </div>
  );
}
