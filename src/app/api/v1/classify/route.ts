// ── POST /api/v1/classify · optional live-LLM classifier ──────────────────────
//
// Demonstrates the protocol's inference seam with a REAL model. crux-act's
// `ingestEnvelope` accepts an injectable `opts.classify` (default:
// `heuristicClassifier`); here we ask a model for the { type, priority } and feed
// the result straight through that same seam — no consumer change.
//
// Deliberately dependency-free (keeps crux-act's zero-runtime-deps ethos): calls
// the Vercel AI Gateway (OpenAI-compatible) over `fetch`, not an SDK. With no
// AI_GATEWAY_API_KEY it returns { available: false } and the playground falls
// back to the in-browser heuristic. Model overridable via AI_GATEWAY_MODEL.

import {
  ingestEnvelope,
  INTENTS,
  PRIORITIES,
  type Classification,
  type WorkType,
  type Priority,
} from "crux-act"

export const dynamic = "force-dynamic"

const GATEWAY_URL = "https://ai-gateway.vercel.sh/v1/chat/completions"
// Default live-classifier model: LongCat (Meituan). Override via AI_GATEWAY_MODEL
// — e.g. `google/gemini-2.5-flash` — if your Gateway credential doesn't include a
// LongCat provider key (the call degrades gracefully either way).
const DEFAULT_MODEL = "meituan/longcat-flash-chat"

// Lets the playground show whether the live classifier is configured + which
// model it will use, before any run.
export async function GET() {
  return Response.json({
    available: !!process.env.AI_GATEWAY_API_KEY,
    model: process.env.AI_GATEWAY_MODEL ?? DEFAULT_MODEL,
  })
}

const SYSTEM =
  "You triage a single inbound message into the ACT protocol's two inferred fields. " +
  "intent (type): task = something to do; request = someone is asking you for something; " +
  "decision = a call only the reader can make; update = FYI, no action. " +
  "priority: high = urgent or deadline-bound; medium = normal; low = whenever / FYI. " +
  'Reply with ONLY a compact JSON object and nothing else: ' +
  '{"type":"task|request|decision|update","priority":"low|medium|high"}.'

// Trust only real protocol enums; fall back to the safe defaults otherwise.
// Tolerant of small / "thinking" models that wrap the JSON in prose or reasoning:
// try the whole string, then the LAST flat {...} block, then a greedy fallback.
function coerce(text: string): Classification {
  const tryParse = (s: string): { type?: unknown; priority?: unknown } | null => {
    try {
      return JSON.parse(s)
    } catch {
      return null
    }
  }
  const flat = text.match(/\{[^{}]*\}/g)
  const parsed =
    tryParse(text.trim()) ??
    (flat ? tryParse(flat[flat.length - 1]) : null) ??
    tryParse(text.match(/\{[\s\S]*\}/)?.[0] ?? "") ??
    {}
  const type: WorkType = (INTENTS as readonly string[]).includes(String(parsed.type))
    ? (parsed.type as WorkType)
    : "update"
  const priority: Priority = (PRIORITIES as readonly string[]).includes(String(parsed.priority))
    ? (parsed.priority as Priority)
    : "medium"
  return { type, priority }
}

export async function POST(request: Request) {
  const key = process.env.AI_GATEWAY_API_KEY
  if (!key) return Response.json({ available: false })
  const model = process.env.AI_GATEWAY_MODEL ?? DEFAULT_MODEL

  let input: { subject?: unknown; body?: unknown }
  try {
    input = await request.json()
  } catch {
    return Response.json({ available: true, ok: false, error: "Body must be valid JSON" }, { status: 400 })
  }

  const body = String(input.body ?? "").slice(0, 4000)
  const subject = input.subject ? String(input.subject).slice(0, 500) : undefined
  if (!body.trim()) {
    return Response.json({ available: true, ok: false, error: "body is required" }, { status: 400 })
  }

  try {
    const res = await fetch(GATEWAY_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model,
        // Roomy: lets a "thinking" model reason and still emit the final JSON.
        // No response_format — not every Gateway model supports it; the prompt
        // + tolerant parsing handle plain instruct, thinking, and free models.
        max_tokens: 1024,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `Subject: ${subject ?? "(none)"}\n\nBody: ${body}` },
        ],
      }),
    })
    if (!res.ok) {
      // Surface the Gateway's actual reason (e.g. rate-limit / needs-credits)
      // instead of a bare status code.
      const rawErr = await res.text()
      let detail = ""
      try {
        const j = JSON.parse(rawErr)
        detail = j?.error?.message ?? j?.message ?? ""
      } catch {
        detail = rawErr.slice(0, 200)
      }
      const retry = res.headers.get("retry-after")
      const base =
        res.status === 429
          ? `AI Gateway rate limit (429)${retry ? ` — retry in ${retry}s` : ""}`
          : `AI Gateway ${res.status}`
      return Response.json(
        { available: true, ok: false, error: detail ? `${base} — ${detail.slice(0, 180)}` : base },
        { status: 502 },
      )
    }

    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
    const classification = coerce(data.choices?.[0]?.message?.content ?? "")

    // The payoff: feed the LLM's answer through the exact same seam the
    // heuristic uses — `ingestEnvelope(env, { classify })`.
    const work = ingestEnvelope(
      {
        connector: "api",
        externalId: "gateway-classify",
        sender: { name: "Demo", handle: "@demo" },
        subject,
        body,
        receivedAt: new Date().toISOString(),
      },
      { classify: () => classification, id: () => "gateway-preview" },
    )

    return Response.json({ available: true, ok: true, classification, work, model })
  } catch (e) {
    return Response.json(
      { available: true, ok: false, error: e instanceof Error ? e.message : "Request failed" },
      { status: 502 },
    )
  }
}
