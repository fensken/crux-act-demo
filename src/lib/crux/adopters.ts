// ── How real channels adopt ACT ───────────────────────────────────────────────
//
// The package ships the *contract* (InboundEnvelope, OutboundTransport, the
// dispatch/capability gate, the Classifier seam); an adopter brings the channel
// implementation. These are worked recipes for the popular channels — inbound
// (build an envelope) + outbound (an OutboundTransport) + what gets better.

export interface AdopterRecipe {
  /** Connector id (matches CONNECTORS). */
  id: string
  mode: string
  /** One-line summary of how the channel maps onto ACT. */
  summary: string
  inbound: string
  outbound: string
  improves: string
}

export const ADOPTER_RECIPES: AdopterRecipe[] = [
  {
    id: "api",
    mode: "Native — first-class",
    summary:
      "Build something new directly on ACT — a fresh app, service, or agent. It emits structured envelopes and acts back through its own transport: full fidelity, no inference, every capability. This is the path ACT really unlocks, not just bolting onto existing inboxes.",
    inbound: `// An ACT-native app/agent emits structured work directly — no inference needed.
import { sendEnvelope } from "crux-act"
await sendEnvelope(
  {
    body: "Approve the data-retention policy draft.",
    intent: "decision", priority: "high",
    action: { required: true, steps: ["Read the draft", "Approve or request changes"] },
  },
  { baseUrl: "https://your-crux-host.example.com" },
)

// …or an AI agent registers one tool and calls it:
import { ACT_TOOL } from "crux-act"
await anthropic.messages.create({ model, tools: [ACT_TOOL], messages })`,
    outbound: `// A native app is bidirectional, so it's fully capable.
import { dispatch, type OutboundTransport } from "crux-act"

const appTransport: OutboundTransport = {
  async deliver(action) {
    await app.deliver(action) // reply / complete / snooze / nudge — your channel
    return { ok: true, message: \`Delivered \${action.kind}\` }
  },
}
await dispatch(action, appTransport)`,
    improves:
      "Net-new experiences that are ACT-native from day one — perfect fidelity, no prose to decode, and every outbound action available.",
  },
  {
    id: "gmail",
    mode: "Bridged + embedding",
    summary:
      "On each new email, wrap it as an envelope. Plain mail is inferred; a sender who speaks ACT can embed a block so even Gmail→Gmail is native.",
    inbound: `// Gmail push (Pub/Sub) → ACT envelope
import { ingestEnvelope } from "crux-act"

ingestEnvelope({
  connector: "gmail",
  externalId: msg.id,              // dedupe + reply threading
  sender: { name: msg.from.name, handle: msg.from.email },
  subject: msg.subject,
  body: msg.text,                  // intent/priority inferred
  attachments: msg.attachments.map((a) => ({
    name: a.filename,
    kind: kindOf(a.mimeType),       // pdf | image | doc | …
    url: a.link,                    // ACT references; Gmail still hosts it
  })),
  receivedAt: msg.internalDate,
})

// …or the sender embeds ACT so it arrives native (no inference):
import { embedAct } from "crux-act"
const body = embedAct("Approve the Q3 plan before Monday.", {
  intent: "decision", priority: "high",
  action: { required: true, steps: ["Open the plan", "Approve or request changes"] },
})
gmail.send({ to, subject, body }) // normal inboxes show only the text`,
    outbound: `// Deliver actions back as real Gmail operations
import { dispatch, type OutboundTransport } from "crux-act"

const gmailTransport: OutboundTransport = {
  async deliver(action, connector) {
    switch (action.kind) {
      case "reply":    await gmail.replyTo(action.workId, action.body); break
      case "complete": await gmail.archive(action.workId); break
      case "snooze":   await gmail.snooze(action.workId); break
      case "nudge":    await gmail.send({ to: action.to, body: action.body })
    }
    return { ok: true, message: \`Gmail \${action.kind} → \${action.to}\` }
  },
}
await dispatch(action, gmailTransport)`,
    improves:
      "A six-paragraph email becomes “Decision · High · due Mon” with a two-step checklist. Attachments are referenced, never re-hosted.",
  },
  {
    id: "slack",
    mode: "Bridged",
    summary:
      "A Slack bot turns every message into an envelope; the classifier infers intent + priority and extracts links. Replies post back to the thread.",
    inbound: `// Slack Events API: on "message"
import { ingestEnvelope } from "crux-act"

ingestEnvelope({
  connector: "slack",
  externalId: event.ts,
  sender: { name: user.real_name, handle: \`@\${user.name}\` },
  channel: { name: \`#\${channel.name}\`, kind: channel.is_im ? "dm" : "channel" },
  body: event.text,               // links auto-extracted, fields inferred
  receivedAt: tsToIso(event.ts),
})`,
    outbound: `import { dispatch, type OutboundTransport } from "crux-act"

const slackTransport: OutboundTransport = {
  async deliver(action) {
    if (action.kind === "reply")
      await slack.chat.postMessage({ channel, thread_ts: action.workId, text: action.body })
    if (action.kind === "complete")
      await slack.reactions.add({ name: "white_check_mark", timestamp: action.workId })
    if (action.kind === "nudge")
      await slack.chat.postMessage({ channel, text: action.body })
    return { ok: true, message: \`Slack \${action.kind}\` }
  },
}
await dispatch(action, slackTransport)`,
    improves:
      "A “@here can someone…?” lost in a busy channel becomes a ranked Request with an owner; your reply is typed (Answer / Delegate / Decline).",
  },
  {
    id: "whatsapp",
    mode: "Bridged",
    summary:
      "The WhatsApp Business webhook maps each message to an envelope (the phone number is the handle). Informal asks become tracked work.",
    inbound: `// WhatsApp Business API webhook
import { ingestEnvelope } from "crux-act"

ingestEnvelope({
  connector: "whatsapp",
  externalId: msg.id,
  sender: { name: contact.profile.name, handle: msg.from }, // phone number
  channel: { name: "WhatsApp", kind: "dm" },
  body: msg.text.body,
  receivedAt: tsToIso(msg.timestamp),
})`,
    outbound: `import { dispatch, type OutboundTransport } from "crux-act"

const whatsappTransport: OutboundTransport = {
  async deliver(action) {
    if (action.kind === "reply" || action.kind === "nudge")
      await wa.messages.text({ to: action.to, body: action.body })
    return { ok: true, message: \`WhatsApp \${action.kind}\` }
  },
}
await dispatch(action, whatsappTransport)`,
    improves:
      "“Don’t forget the expense report” becomes a Task with a due date on your board — instead of scrolling back to find it.",
  },
  {
    id: "discord",
    mode: "Bridged",
    summary:
      "A discord.js bot ingests messages from support/ops channels; questions become Requests you can answer or delegate, with status that follows the thread.",
    inbound: `// discord.js: client.on("messageCreate")
import { ingestEnvelope } from "crux-act"

ingestEnvelope({
  connector: "discord",
  externalId: msg.id,
  sender: { name: msg.author.username, handle: msg.author.tag },
  channel: { name: \`#\${msg.channel.name}\`, kind: "channel" },
  body: msg.content,
  receivedAt: msg.createdAt.toISOString(),
})`,
    outbound: `import { dispatch, type OutboundTransport } from "crux-act"

const discordTransport: OutboundTransport = {
  async deliver(action) {
    const channel = await client.channels.fetch(channelId)
    if (action.kind === "reply" || action.kind === "nudge")
      await channel.send(action.body)
    if (action.kind === "complete")
      await msg.react("✅")
    return { ok: true, message: \`Discord \${action.kind}\` }
  },
}
await dispatch(action, discordTransport)`,
    improves:
      "A question in #help becomes a tracked Request — answered, delegated, or declined — instead of scrolling out of view.",
  },
]
