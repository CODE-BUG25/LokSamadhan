# Marketing Assets

## Landing copy — hero variants

**Variant A (mission-led)**
> AI that listens, predicts, and helps cities act.
> LokSaarthi turns citizen complaints and groundwater signals into decisions officials can act on today.

**Variant B (outcome-led)**
> From grievance to resolution in one pipeline.
> NagarVaani classifies and routes citizen complaints in 12 languages. AquaSentinel forecasts groundwater
> risk 12 months out. One platform, two early-warning systems.

**Variant C (technical audience)**
> A reproducible civic AI stack, not a black box.
> Typed APIs, open datasets, and a training notebook you can actually run. Built for researchers and
> officials who want to verify, not just trust.

## Social posts

**Twitter/X**
> LokSaarthi: an open civic AI platform pairing a 12-language grievance pipeline with an ML groundwater
> early-warning system. Reproducible notebooks, typed APIs, zero-config local demo. 🏙️💧
> [link]

**LinkedIn**
> We built LokSaarthi to close a gap we kept seeing in civic tech: complaint systems and environmental
> monitoring living in separate silos. NagarVaani classifies and routes citizen grievances across 12
> languages; AquaSentinel forecasts ward-level groundwater risk from InSAR + piezometer data. Everything is
> open, typed, and reproducible — including the ML training notebook. Take a look: [link]

## One-page executive summary (outline)

1. **Problem** — Civic complaint systems and environmental risk monitoring operate independently, so cities
   react to crises they could have forecasted.
2. **Solution** — LokSaarthi unifies both into one platform: automated multilingual grievance triage +
   groundwater risk forecasting with recommended interventions.
3. **Key metrics** — 12 languages supported, 9 wards monitored in the demo dataset, ~91% classification
   accuracy, 0.62m forecast MAE (see `docs/API.md` and the research hub for live numbers).
4. **How it works** — Two pipelines, one platform: NagarVaani (translate → classify → draft → route) and
   AquaSentinel (ingest → feature engineer → train → forecast).
5. **Call to action** — Run the local demo in under a minute (`npm install && npm run seed && npm run dev:all`)
   or review the reproducible ML notebook in `ml/train_aquasentinel.ipynb`.

*(Screenshots: capture the Home hero, NagarVaani pipeline trace, and AquaSentinel ward map from a local
`npm run dev:all` session to complete the one-pager as a PDF/slide.)*
