# API Reference

Base URL (local dev): `http://localhost:4000/api`

All responses are JSON. All mutating endpoints validate the request body with Zod and return `400` with a
structured error on failure.

## Grievances

### `POST /api/grievances/process`

Run the NagarVaani pipeline without persisting — used by the live demo page.

Request:
```json
{ "text": "My street light is broken", "language": "en" }
```

Response:
```json
{
  "id": "abc123",
  "classification": { "department": "Public Works", "category": "Street Light" },
  "suggestedResponse": "We will dispatch an electrical maintenance team...",
  "confidence": 0.91,
  "translatedText": "My street light is broken",
  "pipeline": [
    { "step": "translate", "output": "...", "timestamp": "..." },
    { "step": "classify", "output": "Street Light → Public Works", "confidence": 0.91, "timestamp": "..." },
    { "step": "draft_response", "output": "...", "timestamp": "..." },
    { "step": "route", "output": "Routed to Public Works", "timestamp": "..." }
  ]
}
```

### `POST /api/grievances`

Create and persist a grievance (auto-classified).

Request:
```json
{ "text": "My street light is broken", "language": "hi", "wardId": "ward-1" }
```

### `GET /api/grievances?page=1&pageSize=10&status=Received&wardId=ward-1&q=light`

All query params optional. Returns `{ data, pagination }`.

### `GET /api/grievances/:id` · `PATCH /api/grievances/:id`

PATCH body: `{ "status"?: "...", "department"?: "...", "category"?: "..." }`

## Groundwater (AquaSentinel)

### `GET /api/groundwater/wards`
### `GET /api/groundwater/wards/:id` → `{ ward, readings, predictions }`
### `GET /api/groundwater/readings?wardId=ward-1`
### `GET /api/groundwater/predictions?wardId=ward-1`
### `POST /api/groundwater/predict`

Request: `{ "wardId": "ward-1", "horizonMonths": 6 }`

## Stats

### `GET /api/stats/platform`

```json
{
  "totalWards": 9,
  "criticalWards": 2,
  "totalGrievances": 12,
  "resolvedGrievances": 0,
  "resolutionRate": 0,
  "languagesSupported": 12,
  "avgClassificationConfidence": 90
}
```
