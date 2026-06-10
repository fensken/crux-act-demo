// ── GET /api/v1/schema ────────────────────────────────────────────────────────
//
// Runtime discovery (PROTOCOL.md §11). Returns ACT_DESCRIPTOR: the protocol
// version, enums, the message JSON Schema, the ready-to-register agent tool, and
// a worked example — so an app or agent can learn how to talk to this endpoint.

import { ACT_DESCRIPTOR } from "crux-act"

export async function GET() {
  return Response.json(ACT_DESCRIPTOR)
}
