// ── Simulated inbound messages ────────────────────────────────────────────────
//
// Realistic messages from popular channels, so you can fire a fresh one into the
// board and watch the protocol's inbound pipeline classify it live. Most are
// "bridged" (raw text → heuristicClassifier infers intent/priority); a couple are
// native (the source declares ACT). Several carry links/attachments to show that
// ACT references files, never hosts them.

import type { ActAction, Attachment, LinkRef, Priority, WorkType } from "crux-act"

export interface SimTemplate {
  sender: { name: string; handle: string }
  channel?: { name: string; kind: "dm" | "group" | "channel" | "email" }
  subject?: string
  body: string
  links?: LinkRef[]
  attachments?: Attachment[]
  // Native (optional): when present, inference is skipped.
  intent?: WorkType
  priority?: Priority
  action?: ActAction
}

export interface SimChannel {
  id: string
  label: string
  templates: SimTemplate[]
}

export const SIM_CHANNELS: SimChannel[] = [
  {
    id: "api",
    label: "Native (ACT → ACT)",
    templates: [
      {
        sender: { name: "Research Agent", handle: "agent@acme.ai" },
        subject: "Approve the data-retention policy draft",
        body: "I drafted the data-retention policy. It needs your approval before we publish to the team.",
        intent: "decision",
        priority: "high",
        action: {
          required: true,
          steps: ["Read the draft", "Approve, or leave change requests", "Reply with your decision"],
        },
        links: [{ url: "https://acme.ai/docs/retention", label: "Draft" }],
      },
      {
        sender: { name: "Acme CI", handle: "ci@acme.dev" },
        subject: "Build 4471 is green — promote?",
        body: "Build 4471 passed every check. Decide whether to promote it to production.",
        intent: "decision",
        priority: "high",
        action: { required: true, steps: ["Review the run", "Promote or hold"] },
      },
      {
        sender: { name: "Metrics Bot", handle: "bot@acme.app" },
        body: "Your weekly metrics digest is ready — sharing for awareness, no action needed.",
        intent: "update",
        priority: "low",
        action: { required: false },
      },
    ],
  },
  {
    id: "slack",
    label: "Slack",
    templates: [
      {
        sender: { name: "Priya Menon", handle: "@priya" },
        channel: { name: "#engineering", kind: "channel" },
        body: "Can you review my PR before standup? It's blocking the release. https://github.com/acme/app/pull/941",
        links: [{ url: "https://github.com/acme/app/pull/941", label: "PR #941" }],
      },
      {
        sender: { name: "Tom Becker", handle: "@tom" },
        channel: { name: "#design", kind: "channel" },
        body: "Heads up — new mockups are in Figma when you get a chance, no rush. https://figma.com/file/abc",
        links: [{ url: "https://figma.com/file/abc", label: "Figma" }],
      },
      {
        sender: { name: "Nina Alvarez", handle: "@nina" },
        channel: { name: "#leads", kind: "channel" },
        body: "Which vendor are we going with — Acme or Globex? Need your call by EOD.",
      },
    ],
  },
  {
    id: "gmail",
    label: "Gmail",
    templates: [
      {
        sender: { name: "Dana Cole", handle: "dana@legal.example" },
        channel: { name: "Inbox", kind: "email" },
        subject: "Please sign the vendor contract before Friday",
        body: "Flag anything in the redlines — we need the signed copy before Friday.",
        attachments: [{ name: "vendor-contract.pdf", kind: "pdf", size: "640 KB", url: "https://acme.com/files/contract.pdf" }],
      },
      {
        sender: { name: "Acme Billing", handle: "billing@acme.dev" },
        channel: { name: "Inbox", kind: "email" },
        subject: "Your June invoice",
        body: "FYI — your invoice for June is attached. No action needed.",
        attachments: [{ name: "invoice-june.pdf", kind: "pdf", size: "88 KB", url: "https://acme.com/files/invoice.pdf" }],
      },
    ],
  },
  {
    id: "outlook",
    label: "Outlook",
    templates: [
      {
        sender: { name: "Omar Haddad", handle: "omar@acme.com" },
        channel: { name: "Inbox", kind: "email" },
        subject: "Approve the Q3 marketing budget",
        body: "Could you approve the Q3 marketing budget? We're holding the spend until you sign off.",
        links: [{ url: "https://acme.com/sheets/q3-budget", label: "Budget sheet" }],
      },
      {
        sender: { name: "Helena Cho", handle: "helena@acme.com" },
        channel: { name: "Inbox", kind: "email" },
        subject: "Notes from the all-hands",
        body: "Sharing the all-hands recap for awareness — no action needed.",
        attachments: [{ name: "all-hands-notes.doc", kind: "doc", size: "120 KB", url: "https://acme.com/files/notes.doc" }],
      },
    ],
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    templates: [
      {
        sender: { name: "Sofia Reyes", handle: "+1-555-0142" },
        channel: { name: "Finance DM", kind: "dm" },
        body: "Don't forget the expense report for the offsite — finance needs it this week.",
      },
      {
        sender: { name: "Marco Diaz", handle: "+1-555-0177" },
        channel: { name: "Ops group", kind: "group" },
        body: "Urgent: the warehouse scanner is down and orders are piling up. Can you escalate now?",
      },
    ],
  },
  {
    id: "discord",
    label: "Discord",
    templates: [
      {
        sender: { name: "Release Bot", handle: "releases#0001" },
        channel: { name: "#releases", kind: "channel" },
        body: "v2.5.0 shipped to all customers. Sharing for awareness — no action needed.",
      },
      {
        sender: { name: "Kai Tanaka", handle: "kai#2048" },
        channel: { name: "#support", kind: "channel" },
        body: "A customer is asking when SSO ships. Can you confirm the timeline?",
      },
    ],
  },
  {
    id: "webhook",
    label: "Webhook (native)",
    templates: [
      {
        sender: { name: "Stripe", handle: "hooks@stripe.com" },
        subject: "Approve the July payout",
        body: "The July payout of $51,400 is ready. Approve to release funds.",
        intent: "decision",
        priority: "high",
        action: { required: true, steps: ["Review the payout breakdown", "Approve or hold"] },
        links: [{ url: "https://dashboard.stripe.com/payouts", label: "Stripe dashboard" }],
      },
      {
        sender: { name: "Linear", handle: "bot@linear.app" },
        subject: "You were assigned ENG-688",
        body: "Decide whether ENG-688 ships this sprint and update the issue.",
        intent: "decision",
        priority: "high",
        action: {
          required: true,
          steps: ["Review the ENG-688 scope", "Decide: ship or defer", "Update the issue"],
          dueAt: "2026-06-12T17:00:00Z",
        },
        links: [{ url: "https://linear.app/acme/issue/ENG-688", label: "ENG-688" }],
      },
    ],
  },
]

export function channelById(id: string): SimChannel | undefined {
  return SIM_CHANNELS.find((c) => c.id === id)
}

/** Pick a template for a channel, rotating by `seq` so repeats vary. */
export function pickTemplate(channel: SimChannel, seq: number): SimTemplate {
  return channel.templates[seq % channel.templates.length]
}
