// ── Seed data ─────────────────────────────────────────────────────────────────
//
// Two demo accounts and their starting boards. Every Work Object is produced by
// the REAL `ingestEnvelope` — exactly the path a live message takes — so the
// seed doubles as a worked example of the protocol. We inject deterministic
// `id` + `now` so server and client render identically (no hydration drift).
//
// Coverage is intentional: all four intents, all three priorities, statuses
// spanning every board view (today / waiting / later / done), and all three
// ingest origins (bridged inference, native declaration, embedded ACT block).

import { embedAct, ingestEnvelope, toActMessage, type ActMessage, type InboundEnvelope, type WorkObject } from "crux-act"
import { party, type Account, type StoreData } from "@/lib/store/types"

export const SEED_ACCOUNTS: Account[] = [
  { id: "alex", name: "Alex Mercer", handle: "alex@crux.app", color: "bg-indigo-500 text-white" },
  { id: "jordan", name: "Jordan Lee", handle: "jordan@crux.app", color: "bg-emerald-500 text-white" },
]

const ALEX = SEED_ACCOUNTS[0]
const JORDAN = SEED_ACCOUNTS[1]

interface Spec {
  owner: Account
  env: InboundEnvelope
  /** Applied after ingest to place the item in the intended board view. */
  patch?: Partial<WorkObject>
}

const t = (iso: string) => iso

// Helper: build the embedded-ACT Gmail body once.
const mayaBody = embedAct(
  "Maya shared the Q3 launch plan and needs your approval before Monday so marketing can lock the date.",
  {
    intent: "decision",
    priority: "high",
    summary: "Approve the Q3 launch plan before Monday",
    action: {
      required: true,
      steps: ["Open the plan", "Review timeline + budget", "Approve or request changes"],
      dueAt: "2026-06-15T16:00:00Z",
    },
  },
)

const SPECS: Spec[] = [
  // ── Alex's board ──────────────────────────────────────────────────────────
  // NATIVE decision, high → Today. A webhook that already speaks ACT.
  {
    owner: ALEX,
    env: {
      connector: "webhook",
      externalId: "linear-ENG-512",
      sender: { name: "Linear", handle: "bot@linear.app" },
      recipient: party(ALEX),
      subject: "You were assigned ENG-512",
      body: "Decide whether ENG-512 ships this sprint and update the issue.",
      receivedAt: t("2026-06-09T08:05:00Z"),
      intent: "decision",
      priority: "high",
      action: {
        required: true,
        steps: ["Review the ENG-512 scope", "Decide: ship this sprint or defer", "Update the issue status + assignee"],
        dueAt: "2026-06-10T17:00:00Z",
      },
      links: [{ url: "https://linear.app/acme/issue/ENG-512", label: "ENG-512" }],
    },
  },
  // BRIDGED request from Jordan → lands on Alex's board (and into Jordan's Sent).
  {
    owner: ALEX,
    env: {
      connector: "slack",
      externalId: "slack-jordan-deck-1",
      sender: { name: JORDAN.name, handle: JORDAN.handle },
      recipient: party(ALEX),
      channel: { name: "#leadership", kind: "channel" },
      body: "Can you review the board deck before Thursday? I'd like your eyes on the revenue slide.",
      receivedAt: t("2026-06-09T07:55:00Z"),
    },
    patch: { status: "actionable" },
  },
  // BRIDGED request, inferred high → Today. Generic Slack text, classifier infers.
  {
    owner: ALEX,
    env: {
      connector: "slack",
      externalId: "slack-1718053200-91",
      sender: { name: "Priya Menon", handle: "@priya" },
      recipient: party(ALEX),
      channel: { name: "#engineering", kind: "channel" },
      body: "Can you review my PR before standup? It's blocking the release. https://github.com/acme/app/pull/812",
      receivedAt: t("2026-06-09T07:40:00Z"),
    },
    patch: { status: "actionable" },
  },
  // EMBEDDED ACT block inside a Gmail body → treated as native → Today.
  {
    owner: ALEX,
    env: {
      connector: "gmail",
      externalId: "gmail-CABx2",
      sender: { name: "Maya Okafor", handle: "maya@acme.com" },
      recipient: party(ALEX),
      subject: "Q3 launch plan — your approval",
      body: mayaBody,
      receivedAt: t("2026-06-09T06:30:00Z"),
      attachments: [{ name: "Q3-launch-plan.pdf", kind: "pdf", size: "2.1 MB", url: "https://acme.com/files/q3.pdf" }],
    },
  },
  // BRIDGED task with deadline → inferred high → Today, has an attachment.
  {
    owner: ALEX,
    env: {
      connector: "gmail",
      externalId: "gmail-contract-22",
      sender: { name: "Dana Cole", handle: "dana@legal.example" },
      recipient: party(ALEX),
      subject: "Please review the vendor contract before Friday",
      body: "Flag anything in the redlines — we need the signed copy before Friday. https://acme.com/contracts/v2",
      receivedAt: t("2026-06-08T15:20:00Z"),
      attachments: [{ name: "vendor-contract-v2.pdf", kind: "pdf", size: "640 KB", url: "https://acme.com/files/contract.pdf" }],
    },
  },
  // NATIVE task, medium, blocked → Waiting.
  {
    owner: ALEX,
    env: {
      connector: "webhook",
      externalId: "ci-deploy-77",
      sender: { name: "Acme CI", handle: "ci@acme.dev" },
      recipient: party(ALEX),
      subject: "Staging deploy needs your config value",
      body: "The staging deploy is paused until STRIPE_KEY is set. Waiting on the platform team to provision it.",
      receivedAt: t("2026-06-08T11:00:00Z"),
      intent: "task",
      priority: "medium",
      action: { required: true, steps: ["Get STRIPE_KEY from platform", "Set it in staging", "Re-run the deploy"] },
    },
    patch: { status: "waiting" },
  },
  // BRIDGED update, inferred low → Later (FYI newsletter).
  {
    owner: ALEX,
    env: {
      connector: "gmail",
      externalId: "gmail-digest-5",
      sender: { name: "Acme Status", handle: "status@acme.dev" },
      recipient: party(ALEX),
      subject: "Weekly digest — all green",
      body: "FYI: all services green this week, no action needed. Newsletter / digest only.",
      receivedAt: t("2026-06-08T09:00:00Z"),
    },
  },
  // NATIVE request, medium, snoozed → Later.
  {
    owner: ALEX,
    env: {
      connector: "slack",
      externalId: "slack-design-44",
      sender: { name: "Ravi Shah", handle: "@ravi" },
      recipient: party(ALEX),
      channel: { name: "#design", kind: "channel" },
      body: "When you get a chance, could you share feedback on the new onboarding mockups?",
      receivedAt: t("2026-06-07T14:10:00Z"),
      intent: "request",
      priority: "medium",
      action: { required: true, steps: ["Open the Figma", "Leave comments on the onboarding flow"] },
    },
    patch: { snoozed: true },
  },
  // NATIVE decision, high, resolved → Done.
  {
    owner: ALEX,
    env: {
      connector: "webhook",
      externalId: "stripe-payout-9",
      sender: { name: "Stripe", handle: "hooks@stripe.com" },
      recipient: party(ALEX),
      subject: "Approve the June payout",
      body: "The June payout of $48,200 is ready. Approve to release funds.",
      receivedAt: t("2026-06-07T10:00:00Z"),
      intent: "decision",
      priority: "high",
      action: { required: true, steps: ["Review the payout breakdown", "Approve or hold"] },
    },
    patch: { status: "done" },
  },

  // ── Jordan's board ────────────────────────────────────────────────────────
  // BRIDGED request from Alex → Today (shows the cross-account relationship).
  {
    owner: JORDAN,
    env: {
      connector: "slack",
      externalId: "slack-q3-num-1",
      sender: { name: ALEX.name, handle: ALEX.handle },
      recipient: party(JORDAN),
      channel: { name: "#finance", kind: "channel" },
      body: "Can you send me the Q3 revenue numbers before the board meeting? It's pretty urgent.",
      receivedAt: t("2026-06-09T08:20:00Z"),
    },
  },
  // NATIVE decision, high → Today.
  {
    owner: JORDAN,
    env: {
      connector: "webhook",
      externalId: "vercel-prod-3",
      sender: { name: "Vercel", handle: "bot@vercel.com" },
      recipient: party(JORDAN),
      subject: "Promote build 4471 to production?",
      body: "Build 4471 passed all checks on preview. Decide whether to promote it to production.",
      receivedAt: t("2026-06-09T07:15:00Z"),
      intent: "decision",
      priority: "high",
      action: { required: true, steps: ["Review the preview", "Promote or hold"] },
    },
    patch: { status: "in_progress" },
  },
  // BRIDGED task, inferred → Today.
  {
    owner: JORDAN,
    env: {
      connector: "whatsapp",
      externalId: "wa-finance-12",
      sender: { name: "Sofia Reyes", handle: "+1-555-0142" },
      recipient: party(JORDAN),
      channel: { name: "Finance DM", kind: "dm" },
      body: "Don't forget to prepare the expense report for the offsite — finance needs it this week.",
      receivedAt: t("2026-06-08T16:45:00Z"),
    },
  },
  // NATIVE update, low → Later.
  {
    owner: JORDAN,
    env: {
      connector: "discord",
      externalId: "discord-rel-8",
      sender: { name: "Release Bot", handle: "releases#0001" },
      recipient: party(JORDAN),
      channel: { name: "#releases", kind: "channel" },
      body: "v2.4.0 shipped to all customers. No action needed — sharing for awareness.",
      receivedAt: t("2026-06-08T12:30:00Z"),
      intent: "update",
      priority: "low",
      action: { required: false },
    },
  },
  // NATIVE request, medium, blocked → Waiting.
  {
    owner: JORDAN,
    env: {
      connector: "gmail",
      externalId: "gmail-budget-31",
      sender: { name: "Omar Haddad", handle: "omar@acme.com" },
      recipient: party(JORDAN),
      subject: "Need finance sign-off on the marketing budget",
      body: "Could you sign off on the Q3 marketing budget? Waiting on you before we can commit the spend.",
      receivedAt: t("2026-06-07T13:00:00Z"),
      intent: "request",
      priority: "medium",
      action: { required: true, steps: ["Review the budget sheet", "Approve or request changes"] },
    },
    patch: { status: "waiting" },
  },
  // BRIDGED update → Done.
  {
    owner: JORDAN,
    env: {
      connector: "slack",
      externalId: "slack-done-2",
      sender: { name: "Lena Park", handle: "@lena" },
      recipient: party(JORDAN),
      channel: { name: "#ops", kind: "channel" },
      body: "Heads up: the vendor onboarding is complete. All green, no action needed.",
      receivedAt: t("2026-06-06T17:00:00Z"),
    },
    patch: { status: "done" },
  },
]

/** Build the initial shared store. Deterministic — safe for SSR + hydration. */
export function buildSeed(): StoreData {
  const boards: Record<string, WorkObject[]> = {}
  const sent: Record<string, ActMessage[]> = {}
  for (const a of SEED_ACCOUNTS) {
    boards[a.id] = []
    sent[a.id] = []
  }

  SPECS.forEach((spec, i) => {
    const work = ingestEnvelope(spec.env, {
      id: () => `seed_${i}`,
      now: () => spec.env.receivedAt,
      owner: party(spec.owner),
    })
    const placed = spec.patch ? { ...work, ...spec.patch } : work
    boards[spec.owner.id].push(placed)
    // If the sender is one of our accounts, this is also a message they SENT —
    // mirror it into their Sent log so the Sent view is populated out of the box.
    const senderAcct = SEED_ACCOUNTS.find((a) => a.handle === spec.env.sender.handle)
    if (senderAcct) sent[senderAcct.id].push(toActMessage(placed))
  })

  // Newest first.
  for (const id of Object.keys(boards)) {
    boards[id].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
  }
  for (const id of Object.keys(sent)) {
    sent[id].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }

  return {
    accounts: SEED_ACCOUNTS.map((a) => ({ ...a })),
    boards,
    sent,
    progress: {},
  }
}
