// ── App navigation map ────────────────────────────────────────────────────────
//
// One source of truth for the sidebar. Each destination has a plain-language
// title (for non-technical readers), the literal/technical name (tooltip), a
// one-line purpose, and a list of sub-sections. For every page except the board,
// the sub-sections double as a table-of-contents: `id` is an in-page anchor and
// `uses` names the crux-act capabilities that section demonstrates.

import {
  BookOpenIcon,
  CompassIcon,
  FlaskIcon,
  type Icon,
  PlugsConnectedIcon,
  RobotIcon,
  ScalesIcon,
  TrayIcon,
} from "@phosphor-icons/react"

export interface NavSubSection {
  /** In-page anchor id (also the column link target). */
  id: string
  /** Friendly, non-technical label. */
  label: string
  /** One-line plain description. */
  blurb: string
  /** crux-act capabilities this section showcases (technical footer). */
  uses: string[]
}

export interface NavSection {
  href: string
  /** Friendly title shown in the rail + column header. */
  title: string
  /** Literal/technical name (tooltip + column subtext). */
  literal: string
  /** One-line purpose, in plain language. */
  blurb: string
  Icon: Icon
  /** "board" gets the work-list column; everyone else gets the TOC column. */
  kind: "board" | "toc"
  sections: NavSubSection[]
}

export const NAV: NavSection[] = [
  {
    href: "/guide",
    title: "Start here",
    literal: "Guide",
    blurb: "The whole idea in a one-minute tour.",
    Icon: CompassIcon,
    kind: "toc",
    sections: [
      { id: "why", label: "Why ACT", blurb: "Inbox vs. board, side by side", uses: [] },
      { id: "step-1", label: "Your board", blurb: "What needs you, ranked", uses: ["bucketOf", "itemsForView"] },
      { id: "step-2", label: "Receive a message", blurb: "It arrives, auto-sorted", uses: ["ingestEnvelope", "heuristicClassifier"] },
      { id: "step-3", label: "Read it at a glance", blurb: "Four structured fields", uses: ["ActMessage"] },
      { id: "step-4", label: "Act in one click", blurb: "Reply, complete, snooze", uses: ["buildReplyMessage", "applyAndAdvance", "dispatch"] },
      { id: "step-5", label: "Send a message", blurb: "Declare it, or just type", uses: ["parseEnvelope", "ingestEnvelope"] },
      { id: "step-6", label: "Be the other person", blurb: "Watch it land live", uses: [] },
    ],
  },
  {
    href: "/compare",
    title: "Compare",
    literal: "Comparison",
    blurb: "Where email, chat & Slack fall short — and what ACT fixes.",
    Icon: ScalesIcon,
    kind: "toc",
    sections: [
      { id: "compare", label: "Side by side", blurb: "Pick a channel, see the gap", uses: [] },
      { id: "scorecard", label: "Scorecard", blurb: "Every channel vs ACT", uses: [] },
      { id: "bottom-line", label: "The bottom line", blurb: "Why structure wins", uses: [] },
    ],
  },
  {
    href: "/board",
    title: "My work",
    literal: "Board",
    blurb: "A ranked to-do list built from your messages.",
    Icon: TrayIcon,
    kind: "board",
    sections: [],
  },
  {
    href: "/playground",
    title: "Try it",
    literal: "Playground",
    blurb: "Watch a plain message become structured.",
    Icon: FlaskIcon,
    kind: "toc",
    sections: [
      { id: "classify", label: "Sort a message", blurb: "Plain text → intent + priority", uses: ["ingestEnvelope", "heuristicClassifier", "opts.classify"] },
      { id: "embed", label: "Hide ACT in a message", blurb: "Carry structure inside a normal body", uses: ["embedAct", "encodeActBlock", "extractActBlock", "stripActBlock"] },
      { id: "validate", label: "Guard the door", blurb: "Reject bad input before it gets in", uses: ["parseEnvelope", "knownConnectors"] },
    ],
  },
  {
    href: "/connectors",
    title: "Channels",
    literal: "Connectors",
    blurb: "How Gmail, Slack & co. plug in — and what they can do.",
    Icon: PlugsConnectedIcon,
    kind: "toc",
    sections: [
      { id: "recipes", label: "How a channel joins", blurb: "Bridged or ACT-native", uses: ["InboundEnvelope", "OutboundTransport"] },
      { id: "capabilities", label: "What each can do", blurb: "The capability matrix", uses: ["allConnectors", "capabilityFor"] },
      { id: "dispatch", label: "Send something back", blurb: "Outbound, gated by capabilities", uses: ["dispatch", "/api/v1/dispatch"] },
      { id: "register", label: "Add your own", blurb: "Register a channel at runtime", uses: ["registerConnector"] },
    ],
  },
  {
    href: "/agents",
    title: "AI agents",
    literal: "Agents",
    blurb: "One tool, structured work — no prose to format.",
    Icon: RobotIcon,
    kind: "toc",
    sections: [
      { id: "tool", label: "The one tool", blurb: "send_act_message — register it", uses: ["ACT_TOOL"] },
      { id: "discovery", label: "Self-describe", blurb: "Discover the protocol at runtime", uses: ["ACT_DESCRIPTOR", "ENVELOPE_SCHEMA"] },
      { id: "send", label: "Send a task", blurb: "POST a message via the SDK", uses: ["sendEnvelope"] },
    ],
  },
  {
    href: "/protocol",
    title: "Reference",
    literal: "Protocol",
    blurb: "The spec — rendered straight from the package.",
    Icon: BookOpenIcon,
    kind: "toc",
    sections: [
      { id: "fields", label: "The four fields", blurb: "intent · priority · status · action", uses: ["INTENTS", "PRIORITIES", "STATUSES"] },
      { id: "views", label: "Board views", blurb: "How status + priority pick a bucket", uses: ["VIEWS", "bucketOf"] },
      { id: "replies", label: "Typed replies", blurb: "A reply's intent moves the thread", uses: ["REPLY_INTENTS"] },
      { id: "message", label: "The message", blurb: "The canonical ActMessage + vocabulary", uses: ["ActMessage", "ATTACHMENT_KINDS", "KNOWN_CONNECTORS"] },
    ],
  },
]

export function navForPath(pathname: string): NavSection {
  return NAV.find((n) => pathname === n.href) ?? NAV.find((n) => n.kind === "board")!
}
