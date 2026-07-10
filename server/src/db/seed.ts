import { nanoid } from "nanoid";
import { db, sqlite } from "./client.js";
import { runMigrations } from "./migrate.js";
import { wards, groundwaterReadings, groundwaterPredictions, grievances } from "./schema.js";
import { runPipeline } from "../pipeline/nagarvaani.js";

runMigrations();

type WardSeed = {
  id: string;
  name: string;
  zone: string;
  population: number;
  riskLevel: "Low" | "Moderate" | "High" | "Critical";
  riskScore: number;
  centroidX: number;
  centroidY: number;
  polygon: string;
  summary: string;
  baseline: number; // starting depletion index (m below ground)
  trend: number; // meters/year decline
  volatility: number;
};

// 9 wards laid out on a 3x3 grid inside a 600x420 SVG viewbox, each a soft
// irregular hex so the map reads as a real city, not a checkerboard.
const WARD_SEEDS: WardSeed[] = [
  { id: "ward-1", name: "Nehru Nagar", zone: "North", population: 84000, riskLevel: "Critical", riskScore: 92, centroidX: 110, centroidY: 90,
    polygon: "60,40 170,40 200,90 170,150 60,150 30,90", summary: "Dense residential belt over-drafting the northern aquifer; borewell failures reported since 2022.",
    baseline: 18, trend: 2.4, volatility: 0.6 },
  { id: "ward-2", name: "Gandhi Path", zone: "North", population: 61000, riskLevel: "High", riskScore: 74, centroidX: 300, centroidY: 90,
    polygon: "250,40 360,40 390,90 360,150 250,150 220,90", summary: "Mixed-use zone with declining static water levels near the old industrial estate.",
    baseline: 14, trend: 1.6, volatility: 0.5 },
  { id: "ward-3", name: "Shastri Vihar", zone: "North", population: 45000, riskLevel: "Moderate", riskScore: 48, centroidX: 490, centroidY: 90,
    polygon: "440,40 550,40 580,90 550,150 440,150 410,90", summary: "Suburban ward with seasonal recharge from the northern canal offsetting extraction.",
    baseline: 9, trend: 0.7, volatility: 0.4 },
  { id: "ward-4", name: "Indira Colony", zone: "Central", population: 92000, riskLevel: "High", riskScore: 79, centroidX: 110, centroidY: 230,
    polygon: "60,180 170,180 200,230 170,290 60,290 30,230", summary: "Fast-growing colony; InSAR shows measurable land subsidence linked to aquifer compaction.",
    baseline: 16, trend: 2.0, volatility: 0.7 },
  { id: "ward-5", name: "City Center", zone: "Central", population: 38000, riskLevel: "Moderate", riskScore: 55, centroidX: 300, centroidY: 230,
    polygon: "250,180 360,180 390,230 360,290 250,290 220,230", summary: "Commercial core; municipal supply covers most demand, keeping extraction pressure moderate.",
    baseline: 10, trend: 0.9, volatility: 0.4 },
  { id: "ward-6", name: "Lal Bagh", zone: "Central", population: 57000, riskLevel: "Low", riskScore: 22, centroidX: 490, centroidY: 230,
    polygon: "440,180 550,180 580,230 550,290 440,290 410,230", summary: "Green belt with retention ponds; recharge consistently outpaces withdrawal.",
    baseline: 5, trend: 0.2, volatility: 0.3 },
  { id: "ward-7", name: "Ambedkar Nagar", zone: "South", population: 71000, riskLevel: "Critical", riskScore: 88, centroidX: 110, centroidY: 370,
    polygon: "60,320 170,320 200,370 170,420 60,420 30,370", summary: "Southern industrial cluster; highest measured drawdown rate in the city over the last 3 years.",
    baseline: 19, trend: 2.6, volatility: 0.65 },
  { id: "ward-8", name: "Rajiv Enclave", zone: "South", population: 49000, riskLevel: "Moderate", riskScore: 51, centroidX: 300, centroidY: 370,
    polygon: "250,320 360,320 390,370 360,420 250,420 220,370", summary: "Newly developed enclave; risk trending upward as borewell density increases.",
    baseline: 11, trend: 1.1, volatility: 0.45 },
  { id: "ward-9", name: "Sundar Vihar", zone: "South", population: 40000, riskLevel: "Low", riskScore: 28, centroidX: 490, centroidY: 370,
    polygon: "440,320 550,320 580,370 550,420 440,420 410,370", summary: "Riverside ward benefiting from natural floodplain recharge.",
    baseline: 6, trend: 0.3, volatility: 0.3 },
];

// Simple deterministic pseudo-random so re-seeding is reproducible.
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function monthsBack(n: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return d.toISOString().slice(0, 10);
}
function monthsForward(n: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d.toISOString().slice(0, 10);
}

async function seed() {
  console.log("Seeding LokSaarthi database...");

  sqlite.exec(
    "DELETE FROM grievances; DELETE FROM groundwater_predictions; DELETE FROM groundwater_readings; DELETE FROM wards;"
  );

  // Wards
  for (const w of WARD_SEEDS) {
    await db.insert(wards).values({
      id: w.id,
      name: w.name,
      zone: w.zone,
      population: w.population,
      riskLevel: w.riskLevel,
      riskScore: w.riskScore,
      centroidX: w.centroidX,
      centroidY: w.centroidY,
      polygon: w.polygon,
      summary: w.summary,
    });

    // 36 months of historical readings, monthly
    const rand = seededRandom(w.centroidX * 7 + w.centroidY);
    let level = w.baseline;
    const readingRows = [];
    for (let i = 36; i >= 1; i--) {
      level = Math.max(0.5, level - w.trend / 12 + (rand() - 0.5) * w.volatility);
      readingRows.push({
        id: nanoid(),
        wardId: w.id,
        date: monthsBack(i),
        value: Number(level.toFixed(2)),
      });
    }
    for (const r of readingRows) await db.insert(groundwaterReadings).values(r);

    // 12 months forward predictions with widening confidence bands
    let predLevel = level;
    for (let i = 1; i <= 12; i++) {
      predLevel = Math.max(0.5, predLevel - w.trend / 12);
      const band = 0.4 + i * 0.12;
      await db.insert(groundwaterPredictions).values({
        id: nanoid(),
        wardId: w.id,
        date: monthsForward(i),
        value: Number(predLevel.toFixed(2)),
        lower: Number((predLevel - band).toFixed(2)),
        upper: Number((predLevel + band).toFixed(2)),
        modelVersion: "aquasentinel-lgbm-v1",
      });
    }
  }

  // 12 multilingual grievances, run through the real pipeline so seed data
  // demonstrates classification + suggested responses out of the box.
  const GRIEVANCE_SEEDS: { text: string; language: string; wardId: string }[] = [
    { text: "सड़क की लाइट पिछले एक हफ्ते से खराब है, रात में बहुत अंधेरा रहता है।", language: "hi", wardId: "ward-1" },
    { text: "There is a huge pile of garbage near the bus stop that hasn't been cleared in days.", language: "en", wardId: "ward-2" },
    { text: "எங்கள் தெருவில் குடிநீர் குழாய் கசிவு ஏற்பட்டு சாலை முழுவதும் தண்ணீர் தேங்குகிறது.", language: "ta", wardId: "ward-3" },
    { text: "আমাদের এলাকায় ড্রেন বন্ধ হয়ে জল জমে থাকে, মশার উপদ্রব বেড়েছে।", language: "bn", wardId: "ward-4" },
    { text: "మా వీధిలో రోడ్డు గుంతలు పడి ప్రమాదకరంగా మారింది, వెంటనే మరమ్మతు చేయాలి.", language: "te", wardId: "ward-5" },
    { text: "आमच्या भागातील सार्वजनिक शौचालय अत्यंत अस्वच्छ आहे, त्वरित सफाई आवश्यक आहे.", language: "mr", wardId: "ward-6" },
    { text: "ನಮ್ಮ ಬಡಾವಣೆಯಲ್ಲಿ ಕುಡಿಯುವ ನೀರಿನ ಪೂರೈಕೆ ಮೂರು ದಿನಗಳಿಂದ ಸ್ಥಗಿತಗೊಂಡಿದೆ.", language: "kn", wardId: "ward-7" },
    { text: "ഞങ്ങളുടെ പ്രദേശത്ത് മാലിന്യം കത്തിക്കുന്നത് വായു മലിനീകരണത്തിന് കാരണമാകുന്നു.", language: "ml", wardId: "ward-8" },
    { text: "ਸਾਡੀ ਗਲੀ ਵਿੱਚ ਸੀਵਰੇਜ ਦਾ ਪਾਣੀ ਓਵਰਫਲੋ ਹੋ ਰਿਹਾ ਹੈ, ਬਦਬੂ ਬਹੁਤ ਹੈ।", language: "pa", wardId: "ward-9" },
    { text: "ਅਵਾਰਾ ਕੁੱਤਿਆਂ ਦੀ ਗਿਣਤੀ ਵਧ ਗਈ ਹੈ ਅਤੇ ਬੱਚਿਆਂ ਲਈ ਖ਼ਤਰਾ ਬਣ ਰਹੇ ਹਨ।", language: "pa", wardId: "ward-1" },
    { text: "The public park in our ward has broken swings and no lighting after dark.", language: "en", wardId: "ward-3" },
    { text: "అనధికారికంగా భవన నిర్మాణం జరుగుతోంది, రోడ్డుపై ఆక్రమణ పెరుగుతోంది.", language: "te", wardId: "ward-6" },
  ];

  for (const g of GRIEVANCE_SEEDS) {
    const pipeline = runPipeline(g.text, g.language);
    const now = new Date().toISOString();
    await db.insert(grievances).values({
      id: nanoid(),
      text: g.text,
      language: g.language,
      translatedText: pipeline.translatedText,
      wardId: g.wardId,
      department: pipeline.department,
      category: pipeline.category,
      suggestedResponse: pipeline.suggestedResponse,
      confidence: pipeline.confidence,
      status: "Suggested Response",
      pipeline: pipeline.steps,
      createdAt: now,
      updatedAt: now,
    });
  }

  console.log(`Seeded ${WARD_SEEDS.length} wards and ${GRIEVANCE_SEEDS.length} grievances.`);
}

seed()
  .then(() => {
    console.log("✅ Seed complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  });
