// A simulated OutboundTransport. The package defines the *contract*
// (`OutboundTransport` + the `dispatch`/`capabilityFor` gate); an adopter
// supplies the real channel call. Here we simulate delivery so the demo can
// show the full outbound path without wiring real Gmail/Slack APIs.

import type { ConnectorMeta, OutboundAction, OutboundResult, OutboundTransport } from "crux-act"

export const simulatedTransport: OutboundTransport = {
  deliver(action: OutboundAction, connector: ConnectorMeta): OutboundResult {
    const what =
      action.kind === "reply"
        ? `${action.replyLabel ?? "Reply"} delivered as ${connector.deliversAs}`
        : action.kind === "nudge"
          ? `Nudge sent via ${connector.deliversAs}`
          : action.kind === "complete"
            ? `Marked complete on ${connector.label}`
            : `Snoozed on ${connector.label}`
    return { ok: true, message: `${what} → ${action.to}` }
  },
}
