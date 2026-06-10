// ── Presentation layer (client-owned) ────────────────────────────────────────
//
// `crux-act` ships zero presentation — no icons, no colors, no brand strings
// (see its CLAUDE.md: "no presentation/formatting strings ... belong to a
// client"). This file IS that client layer: it maps the protocol's enums onto
// icons + Tailwind classes. The labels themselves come from the package
// (`TYPE_LABEL`, `PRIORITY_LABEL`) so they can't drift from the standard.

import {
  ArrowBendUpLeftIcon,
  BracketsCurlyIcon,
  CheckCircleIcon,
  CheckSquareIcon,
  CircleIcon,
  ClockIcon,
  DiscordLogoIcon,
  FlagIcon,
  GoogleLogoIcon,
  HourglassMediumIcon,
  type Icon,
  LightningIcon,
  MegaphoneIcon,
  MicrosoftOutlookLogoIcon,
  PaperPlaneTiltIcon,
  PlugIcon,
  QuestionIcon,
  ScalesIcon,
  SlackLogoIcon,
  SunIcon,
  WebhooksLogoIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react"
import {
  PRIORITY_LABEL,
  TYPE_LABEL,
  VIEWS,
  type ConnectorId,
  type Priority,
  type Status,
  type ViewId,
  type WorkType,
} from "crux-act"

export interface Meta {
  label: string
  Icon: Icon
  /** badge classes (bg + text + border). */
  badge: string
  /** a solid dot color, for compact rows. */
  dot: string
  /** plain-language meaning, shown as a hover tooltip on the badge. */
  hint: string
}

export const INTENT_META: Record<WorkType, Meta> = {
  task: {
    label: TYPE_LABEL.task,
    Icon: CheckSquareIcon,
    badge: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400",
    dot: "bg-blue-500",
    hint: "Something for you to do",
  },
  request: {
    label: TYPE_LABEL.request,
    Icon: QuestionIcon,
    badge: "bg-violet-500/10 text-violet-600 border-violet-500/20 dark:text-violet-400",
    dot: "bg-violet-500",
    hint: "Someone's asking you for something",
  },
  decision: {
    label: TYPE_LABEL.decision,
    Icon: ScalesIcon,
    badge: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
    dot: "bg-amber-500",
    hint: "A call only you can make",
  },
  update: {
    label: TYPE_LABEL.update,
    Icon: MegaphoneIcon,
    badge: "bg-teal-500/10 text-teal-600 border-teal-500/20 dark:text-teal-400",
    dot: "bg-teal-500",
    hint: "Just so you know — no action needed",
  },
}

export const PRIORITY_META: Record<Priority, Meta> = {
  high: {
    label: PRIORITY_LABEL.high,
    Icon: LightningIcon,
    badge: "bg-red-500/10 text-red-600 border-red-500/20 dark:text-red-400",
    dot: "bg-red-500",
    hint: "Urgent or has a deadline",
  },
  medium: {
    label: PRIORITY_LABEL.medium,
    Icon: FlagIcon,
    badge: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
    dot: "bg-amber-500",
    hint: "Normal importance",
  },
  low: {
    label: PRIORITY_LABEL.low,
    Icon: CircleIcon,
    badge: "bg-stone-500/10 text-stone-600 border-stone-500/20 dark:text-stone-400",
    dot: "bg-stone-400",
    hint: "Whenever — no rush",
  },
}

export const STATUS_META: Record<Status, { label: string; dot: string; badge: string; hint: string }> = {
  new: { label: "New", dot: "bg-stone-400", badge: "bg-stone-500/10 text-stone-600 dark:text-stone-300", hint: "Just arrived" },
  actionable: { label: "Actionable", dot: "bg-blue-500", badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400", hint: "Ready for you to work on" },
  in_progress: { label: "In progress", dot: "bg-amber-500", badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400", hint: "You're working on it" },
  waiting: { label: "Waiting", dot: "bg-violet-500", badge: "bg-violet-500/10 text-violet-600 dark:text-violet-400", hint: "Waiting on someone else" },
  done: { label: "Done", dot: "bg-emerald-500", badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", hint: "Finished" },
}

export const VIEW_ICON: Record<ViewId, Icon> = {
  today: SunIcon,
  waiting: HourglassMediumIcon,
  later: ClockIcon,
  done: CheckCircleIcon,
}

/** VIEWS metadata (id/title/description) re-exported from the package. */
export const VIEW_LIST = VIEWS

/**
 * A client-only pseudo-view for sent messages. The package's VIEWS cover the
 * received board (today/waiting/later/done); "Sent" is a separate collection
 * (an account's `sent` ActMessage log), surfaced as a sibling tab.
 */
export const SENT_VIEW = { id: "sent", title: "Sent", description: "Messages you've sent" } as const
export const SENT_ICON = PaperPlaneTiltIcon

export interface ConnectorPresentation {
  Icon: Icon
  /** brand-ish text color. */
  color: string
}

const CONNECTOR_PRESENTATION: Record<string, ConnectorPresentation> = {
  api: { Icon: BracketsCurlyIcon, color: "text-rose-500" },
  gmail: { Icon: GoogleLogoIcon, color: "text-red-500" },
  outlook: { Icon: MicrosoftOutlookLogoIcon, color: "text-sky-500" },
  whatsapp: { Icon: WhatsappLogoIcon, color: "text-green-500" },
  slack: { Icon: SlackLogoIcon, color: "text-fuchsia-500" },
  discord: { Icon: DiscordLogoIcon, color: "text-indigo-500" },
  webhook: { Icon: WebhooksLogoIcon, color: "text-stone-500" },
}

export function connectorPresentation(id: ConnectorId): ConnectorPresentation {
  return CONNECTOR_PRESENTATION[id] ?? { Icon: PlugIcon, color: "text-stone-500" }
}

export const REPLY_ICON = ArrowBendUpLeftIcon

/** Stable avatar accent classes for a demo account color token. */
export function avatarClass(color: string): string {
  return color
}
