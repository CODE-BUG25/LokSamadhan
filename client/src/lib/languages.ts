export const LANGUAGES: { code: string; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "mr", label: "Marathi", native: "मराठी" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ml", label: "Malayalam", native: "മലയാളം" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી" },
  { code: "ur", label: "Urdu", native: "اردو" },
  { code: "or", label: "Odia", native: "ଓଡ଼ିଆ" },
];

export const SAMPLE_COMPLAINTS: Record<string, string> = {
  en: "There is a huge pile of garbage near the bus stop that hasn't been cleared in days.",
  hi: "सड़क की लाइट पिछले एक हफ्ते से खराब है, रात में बहुत अंधेरा रहता है।",
  ta: "எங்கள் தெருவில் குடிநீர் குழாய் கசிவு ஏற்பட்டு சாலை முழுவதும் தண்ணீர் தேங்குகிறது.",
  bn: "আমাদের এলাকায় ড্রেন বন্ধ হয়ে জল জমে থাকে, মশার উপদ্রব বেড়েছে।",
  te: "మా వీధిలో రోడ్డు గుంతలు పడి ప్రమాదకరంగా మారింది, వెంటనే మరమ్మతు చేయాలి.",
  mr: "आमच्या भागातील सार्वजनिक शौचालय अत्यंत अस्वच्छ आहे, त्वरित सफाई आवश्यक आहे.",
  kn: "ನಮ್ಮ ಬಡಾವಣೆಯಲ್ಲಿ ಕುಡಿಯುವ ನೀರಿನ ಪೂರೈಕೆ ಮೂರು ದಿನಗಳಿಂದ ಸ್ಥಗಿತಗೊಂಡಿದೆ.",
  ml: "ഞങ്ങളുടെ പ്രദേശത്ത് മാലിന്യം കത്തിക്കുന്നത് വായു മലിനീകരണത്തിന് കാരണമാകുന്നു.",
  pa: "ਸਾਡੀ ਗਲੀ ਵਿੱਚ ਸੀਵਰੇਜ ਦਾ ਪਾਣੀ ਓਵਰਫਲੋ ਹੋ ਰਿਹਾ ਹੈ, ਬਦਬੂ ਬਹੁਤ ਹੈ।",
  gu: "અમારા વિસ્તારમાં પાણીનો પુરવઠો ત્રણ દિવસથી બંધ છે.",
  ur: "ہماری گلی کی سٹریٹ لائٹ ایک ہفتے سے خراب ہے۔",
  or: "ଆମ ଏଲାକାରେ ରାସ୍ତା ଅତ୍ୟନ୍ତ ଖରାପ ଅବସ୍ଥାରେ ଅଛି।",
};

export const RISK_COLORS: Record<string, string> = {
  Low: "#16a34a",
  Moderate: "#eab308",
  High: "#ea580c",
  Critical: "#dc2626",
};
