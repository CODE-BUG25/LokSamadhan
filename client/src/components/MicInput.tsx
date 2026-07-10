import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Maps our internal language codes to the BCP-47 locale tags the Web Speech
// API expects for recognition. Browser/OS speech-service coverage for
// Indian languages varies — Chrome/Edge on desktop generally cover all of
// these via Google's speech service; quality varies by language.
const RECOGNITION_LOCALE: Record<string, string> = {
  en: "en-IN", hi: "hi-IN", ta: "ta-IN", bn: "bn-IN", te: "te-IN",
  mr: "mr-IN", kn: "kn-IN", ml: "ml-IN", pa: "pa-IN", gu: "gu-IN",
  ur: "ur-IN", or: "or-IN",
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
};

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function MicInput({
  language,
  onFinalTranscript,
  disabled,
}: {
  language: string;
  onFinalTranscript: (transcript: string) => void;
  disabled?: boolean;
}) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setSupported(getSpeechRecognitionCtor() !== null);
  }, []);

  function startListening() {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSupported(false);
      return;
    }
    setPermissionError(null);
    const recognition = new Ctor();
    recognition.lang = RECOGNITION_LOCALE[language] ?? "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let finalText = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += transcript;
        else interim += transcript;
      }
      setInterimText(interim);
      if (finalText.trim()) {
        setListening(false);
        setInterimText("");
        onFinalTranscript(finalText.trim());
      }
    };

    recognition.onerror = (event: any) => {
      setListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setPermissionError("Microphone access was blocked. Allow microphone permission in your browser and try again.");
      } else if (event.error === "no-speech") {
        setPermissionError("No speech detected. Try again and speak clearly after tapping the mic.");
      } else {
        setPermissionError("Voice recognition hit an error. You can also type your grievance instead.");
      }
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  if (!supported) {
    return (
      <div className="rounded-lg border border-dashed border-indigo-200 bg-indigo-50/60 p-3 text-xs text-indigo-500">
        Voice input needs Chrome or Edge on desktop or Android. Type your grievance below instead.
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={listening ? stopListening : startListening}
          aria-pressed={listening}
          aria-label={listening ? "Stop recording" : "Speak your grievance"}
          className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-500 disabled:opacity-50 ${
            listening ? "bg-saffron-500 text-indigo-900" : "bg-indigo-700 text-white hover:bg-indigo-600"
          }`}
        >
          {listening && <span className="pulse-ring absolute inset-0 rounded-full bg-saffron-400" aria-hidden="true" />}
          <MicIcon />
        </button>
        <div>
          <div className="text-sm font-semibold text-indigo-800">
            {listening ? "Listening… speak now" : "Speak your grievance"}
          </div>
          <div className="text-xs text-indigo-400">
            {listening
              ? "It will transcribe and register automatically when you stop."
              : "Tap the mic, describe the problem out loud."}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {interimText && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 rounded-lg bg-indigo-50 p-3 text-sm italic text-indigo-500"
            aria-live="polite"
          >
            "{interimText}"
          </motion.p>
        )}
      </AnimatePresence>

      {permissionError && (
        <p role="alert" className="mt-3 text-xs text-red-600">
          {permissionError}
        </p>
      )}
    </div>
  );
}

function MicIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}
