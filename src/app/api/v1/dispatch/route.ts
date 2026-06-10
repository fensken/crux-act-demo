// ── POST /api/v1/dispatch · the outbound contract from PROTOCOL.md §6 ──────────
//
// The mirror of the inbound endpoint: an OutboundAction in, a capability-gated
// delivery out. `dispatch` enforces the connector's advertised capabilities
// (a one-way webhook can't reply/nudge), then hands off to an OutboundTransport
// — here the demo's simulator. Returns { ok, message }.

import { dispatch, type OutboundAction, type OutboundKind } from "crux-act"

import { simulatedTransport } from "@/lib/crux/transport"

export const dynamic = "force-dynamic"

const KINDS: OutboundKind[] = ["reply", "complete", "snooze", "nudge"]

export async function POST(request: Request) {
  let input: Partial<OutboundAction>
  try {
    input = await request.json()
  } catch {
    return Response.json({ ok: false, message: "Body must be valid JSON" }, { status: 400 })
  }

  if (!input.kind || !KINDS.includes(input.kind)) {
    return Response.json({ ok: false, message: "kind must be reply | complete | snooze | nudge" }, { status: 400 })
  }
  if (!input.connector) {
    return Response.json({ ok: false, message: "connector is required" }, { status: 400 })
  }

  const action: OutboundAction = {
    kind: input.kind,
    workId: input.workId ?? "http-dispatch",
    connector: input.connector,
    to: input.to ?? input.connector,
    body: input.body,
    replyLabel: input.replyLabel,
  }

  // dispatch returns { ok:false } for an unknown connector or a gated capability
  // (not a thrown error), so a blocked action is a 200 with ok:false — the gate
  // is the point of the demo, not an HTTP failure.
  const result = await dispatch(action, simulatedTransport)
  return Response.json(result)
}
