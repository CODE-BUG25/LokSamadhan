import type { PipelineStep } from "../db/schema.js";

/**
 * NagarVaani demo pipeline.
 *
 * This is a deterministic, dependency-free stand-in for a real LLM pipeline so
 * the platform runs fully offline with no API keys. Each stage is structured
 * exactly like a real LLM-backed pipeline would be (translate -> classify ->
 * draft_response -> route), each emitting a timestamped step with a
 * confidence score, so swapping in a real model later is a drop-in change.
 *
 * To wire in a real LLM: replace `translate()` and `classify()` bodies with
 * calls to the Anthropic Messages API (see /docs/ML_AND_LLM.md) using the
 * ANTHROPIC_API_KEY env var. The response shape (PipelineResult) stays
 * identical so no downstream code changes.
 */

export type PipelineResult = {
  translatedText: string;
  department: string;
  category: string;
  suggestedResponse: string;
  confidence: number;
  steps: PipelineStep[];
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English", hi: "Hindi", ta: "Tamil", bn: "Bengali", te: "Telugu",
  mr: "Marathi", kn: "Kannada", ml: "Malayalam", pa: "Punjabi", gu: "Gujarati",
  ur: "Urdu", or: "Odia",
};

// Lightweight keyword -> (category, department) map covering common civic
// complaint topics across languages (keywords transliterated + native script).
const CATEGORY_RULES: { keywords: string[]; category: string; department: string }[] = [
  { keywords: ["street light", "streetlight", "light", "लाइट", "बत्ती", "விளக்கு"], category: "Street Light", department: "Public Works" },
  { keywords: ["garbage", "trash", "waste", "कचरा", "கழிவு", "চর্জ", "మురుగు", "burning", "কত"], category: "Sanitation", department: "Sanitation Dept." },
  { keywords: ["water", "pipe", "leak", "drink", "पानी", "குழாய்", "నీరు", "ಪೂರೈಕೆ", "ਪਾਣੀ"], category: "Water Supply", department: "Water Board" },
  { keywords: ["drain", "sewer", "overflow", "নালা", "ড্রেন", "ਸੀਵਰੇਜ", "जमा"], category: "Drainage & Sewerage", department: "Public Health Engineering" },
  { keywords: ["road", "pothole", "गड्ढ", "রাস্তা", "గుంతలు", "encroach", "ఆక్రమణ"], category: "Roads", department: "Public Works" },
  { keywords: ["toilet", "शौचालय", "sanitation", "अस्वच्छ"], category: "Public Sanitation", department: "Sanitation Dept." },
  { keywords: ["park", "swing", "बाग", "park lighting"], category: "Parks & Recreation", department: "Parks Dept." },
  { keywords: ["dog", "stray", "কুকুর", "ਕੁੱਤ"], category: "Animal Control", department: "Animal Welfare Cell" },
  { keywords: ["construction", "building", "निर्माण", "భవన"], category: "Illegal Construction", department: "Town Planning" },
];

const RESPONSE_TEMPLATES: Record<string, string> = {
  "Street Light": "We will dispatch an electrical maintenance team to inspect and repair the reported street light within 3 working days.",
  "Sanitation": "Your complaint has been routed to the Sanitation Dept. A collection crew will be scheduled for this location within 48 hours.",
  "Water Supply": "We have logged your water supply issue and notified the Water Board. A technician will assess the pipeline within 2 working days.",
  "Drainage & Sewerage": "A drainage inspection team will be sent to clear the blockage and assess the overflow within 48 hours.",
  "Roads": "Your road maintenance request has been forwarded to Public Works for a site survey and repair scheduling.",
  "Public Sanitation": "A cleaning crew will be assigned to service this facility, with a compliance check to follow within the week.",
  "Parks & Recreation": "The Parks Dept. will inspect the reported equipment and lighting, and schedule repairs.",
  "Animal Control": "The Animal Welfare Cell has been notified for a capture-and-relocate visit to this area.",
  "Illegal Construction": "Town Planning has been alerted for a site inspection to verify permit compliance.",
  "General": "Your complaint has been received and will be triaged by the relevant civic department within 3 working days.",
};

// Minimal phrase-level translation table for the seed corpus so the demo can
// show a translated preview offline. Falls back to a bracketed passthrough.
function translate(text: string, language: string): string {
  if (language === "en") return text;
  const dict: Record<string, string> = {
    "सड़क की लाइट पिछले एक हफ्ते से खराब है, रात में बहुत अंधेरा रहता है।":
      "The street light has been broken for the past week; it stays very dark at night.",
    "एंगल की सड़क": "street corner",
    "எங்கள் தெருவில் குடிநீர் குழாய் கசிவு ஏற்பட்டு சாலை முழுவதும் தண்ணீர் தேங்குகிறது.":
      "There is a drinking water pipe leak on our street and water is pooling across the road.",
    "আমাদের এলাকায় ড্রেন বন্ধ হয়ে জল জমে থাকে, মশার উপদ্রব বেড়েছে।":
      "The drain in our area is blocked and waterlogged, causing a rise in mosquitoes.",
    "మా వీధిలో రోడ్డు గుంతలు పడి ప్రమాదకరంగా మారింది, వెంటనే మరమ్మతు చేయాలి.":
      "Our street has dangerous potholes that need immediate repair.",
    "आमच्या भागातील सार्वजनिक शौचालय अत्यंत अस्वच्छ आहे, त्वरित सफाई आवश्यक आहे.":
      "The public toilet in our area is extremely unclean and needs urgent cleaning.",
    "ನಮ್ಮ ಬಡಾವಣೆಯಲ್ಲಿ ಕುಡಿಯುವ ನೀರಿನ ಪೂರೈಕೆ ಮೂರು ದಿನಗಳಿಂದ ಸ್ಥಗಿತಗೊಂಡಿದೆ.":
      "Drinking water supply in our neighborhood has been cut off for three days.",
    "ഞങ്ങളുടെ പ്രദേശത്ത് മാലിന്യം കത്തിക്കുന്നത് വായു മലിനീകരണത്തിന് കാരണമാകുന്നു.":
      "Waste burning in our area is causing air pollution.",
    "ਸਾਡੀ ਗਲੀ ਵਿੱਚ ਸੀਵਰੇਜ ਦਾ ਪਾਣੀ ਓਵਰਫਲੋ ਹੋ ਰਿਹਾ ਹੈ, ਬਦਬੂ ਬਹੁਤ ਹੈ।":
      "Sewerage water is overflowing in our street and the smell is very bad.",
    "ਅਵਾਰਾ ਕੁੱਤਿਆਂ ਦੀ ਗਿਣਤੀ ਵਧ ਗਈ ਹੈ ਅਤੇ ਬੱਚਿਆਂ ਲਈ ਖ਼ਤਰਾ ਬਣ ਰਹੇ ਹਨ।":
      "The number of stray dogs has increased and they are becoming a danger to children.",
    "అనధికారికంగా భవన నిర్మాణం జరుగుతోంది, రోడ్డుపై ఆక్రమణ పెరుగుతోంది.":
      "Unauthorized construction is happening and encroachment on the road is increasing.",
  };
  return dict[text] ?? `[Auto-translated from ${LANGUAGE_NAMES[language] ?? language}] ${text}`;
}

function classify(englishText: string): { category: string; department: string; confidence: number } {
  const lower = englishText.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    const hit = rule.keywords.some((k) => lower.includes(k.toLowerCase()) || englishText.includes(k));
    if (hit) {
      return { category: rule.category, department: rule.department, confidence: 0.86 + Math.random() * 0.1 };
    }
  }
  return { category: "General", department: "General Administration", confidence: 0.55 + Math.random() * 0.15 };
}

export function runPipeline(text: string, language: string): PipelineResult {
  const now = () => new Date().toISOString();
  const steps: PipelineStep[] = [];

  const translatedText = translate(text, language);
  steps.push({ step: "translate", output: translatedText, timestamp: now() });

  const { category, department, confidence } = classify(translatedText);
  steps.push({ step: "classify", output: `${category} → ${department}`, confidence: Number(confidence.toFixed(2)), timestamp: now() });

  const suggestedResponse = RESPONSE_TEMPLATES[category] ?? RESPONSE_TEMPLATES.General;
  steps.push({ step: "draft_response", output: suggestedResponse, timestamp: now() });

  steps.push({ step: "route", output: `Routed to ${department}`, timestamp: now() });

  return {
    translatedText,
    department,
    category,
    suggestedResponse,
    confidence: Number(confidence.toFixed(2)),
    steps,
  };
}
