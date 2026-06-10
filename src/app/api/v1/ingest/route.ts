// ── POST /api/v1/ingest · GET /api/v1/ingest (drain) ──────────────────────────
//
// The reference ingest endpoint from PROTOCOL.md §5. A thin HTTP handler:
//   POST → parseEnvelope (trust boundary) → ingestEnvelope (normalize/classify)
//          → enqueue → 202 { ok, workId, work }
//   GET  → drain the pending queue → 200 { items }
//
// No database: the queue is an in-memory, module-level array (resets when the
// dev server restarts). A client "drains" it onto the signed-in account's board.

import { ingestEnvelope, parseEnvelope, type WorkObject } from "crux-act"

export const dynamic = "force-dynamic"

const queue: WorkObject[] = []

export async function POST(request: Request) {
  let input: unknown
  try {
    input = await request.json()
  } catch {
    return Response.json({ ok: false, error: "Body must be valid JSON" }, { status: 400 })
  }

  // Validate untrusted input at the edge before trusting ingestEnvelope.
  const parsed = parseEnvelope(input)
  if (!parsed.ok) {
    return Response.json({ ok: false, error: parsed.error }, { status: 400 })
  }

  const work = ingestEnvelope(parsed.env)
  queue.push(work)
  return Response.json({ ok: true, workId: work.id, work }, { status: 202 })
}

export async function GET() {
  const items = queue.splice(0, queue.length)
  return Response.json({ items })
}
