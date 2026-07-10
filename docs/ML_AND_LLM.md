# Wiring in a Real LLM (Anthropic API)

The shipped NagarVaani pipeline (`server/src/pipeline/nagarvaani.ts`) is deterministic and rule-based on
purpose — it lets the whole platform run offline with zero API keys, zero cost, and zero flakiness in CI.
The `PipelineResult` shape it returns is identical to what a real LLM-backed version would produce, so
upgrading it is a contained, drop-in change.

## 1. Add the SDK

```bash
npm install @anthropic-ai/sdk --workspace server
```

## 2. Set the API key

Add to `server/.env` (see `.env.example`):
```
ANTHROPIC_API_KEY=sk-ant-...
```

## 3. Replace `translate()` and `classify()`

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function translate(text: string, language: string): Promise<string> {
  if (language === "en") return text;
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 500,
    messages: [{ role: "user", content: `Translate this civic complaint to English, output only the translation:\n\n${text}` }],
  });
  return msg.content.find((b) => b.type === "text")?.text ?? text;
}

async function classify(englishText: string) {
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 300,
    system: "You classify civic grievances. Respond ONLY with JSON: {\"category\": string, \"department\": string, \"confidence\": number}.",
    messages: [{ role: "user", content: englishText }],
  });
  const text = msg.content.find((b) => b.type === "text")?.text ?? "{}";
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}
```

## 4. Update `runPipeline` to `await` both calls

Since `translate`/`classify` become async, mark `runPipeline` as `async` and update the two call sites in
`server/src/routes/grievances.ts` (`process` and the create route) to `await runPipeline(...)`.

## 5. Keep the tests meaningful

The existing Vitest suite (`grievances.test.ts`) asserts on category/department for a fixed input. If you
switch to a real model, either mock the Anthropic client in tests (recommended — keeps CI deterministic and
free) or move those specific assertions to a manual/integration-only test tier.

## Cost & reliability note

A real LLM call adds latency (~1-3s) and a per-request cost. For a high-volume production deployment,
consider batching translation/classification, caching repeated complaint patterns, and falling back to the
rule-based classifier if the API call times out or errors — the two implementations return the same shape,
so a try/catch fallback is straightforward.
