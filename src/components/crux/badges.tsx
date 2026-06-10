import { getConnector, type Priority, type Status, type WorkObject, type WorkType } from "crux-act"

import { connectorPresentation, INTENT_META, PRIORITY_META, STATUS_META } from "@/lib/crux/presentation"
import { cn } from "@/lib/utils"

function Chip({
  className,
  title,
  children,
}: {
  className?: string
  title?: string
  children: React.ReactNode
}) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap",
        className,
      )}
    >
      {children}
    </span>
  )
}

export function IntentBadge({ type }: { type: WorkType }) {
  const m = INTENT_META[type]
  return (
    <Chip className={m.badge} title={m.hint}>
      <m.Icon className="size-3.5" /> {m.label}
    </Chip>
  )
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const m = PRIORITY_META[priority]
  return (
    <Chip className={m.badge} title={m.hint}>
      <m.Icon className="size-3.5" /> {m.label}
    </Chip>
  )
}

export function StatusBadge({ status }: { status: Status }) {
  const m = STATUS_META[status]
  return (
    <Chip className={cn("border-transparent", m.badge)} title={m.hint}>
      <span className={cn("size-1.5 rounded-full", m.dot)} /> {m.label}
    </Chip>
  )
}

// ── Origin: how the structure got here ──────────────────────────────────────
export type Origin = "bridged" | "native" | "embedded"

/** Bridged = inferred from prose · Native = declared · Embedded = ACT block in body. */
export function originOf(w: WorkObject): Origin {
  if (w.raw?.embeddedAct) return "embedded"
  if (w.raw?.action) return "native"
  return "bridged"
}

const ORIGIN_META: Record<Origin, { label: string; hint: string; className?: string }> = {
  bridged: {
    label: "auto-sorted by ACT",
    hint: "Bridged — ACT read the plain message and worked out the structure",
  },
  native: {
    label: "sent ready-structured",
    hint: "Native — the sender declared the structure up front",
    className: "text-emerald-600 dark:text-emerald-400",
  },
  embedded: {
    label: "structure built in",
    hint: "Embedded — an ACT block was carried inside the message body",
    className: "text-teal-600 dark:text-teal-400",
  },
}

export function ConnectorBadge({ source }: { source: string }) {
  const cp = connectorPresentation(source)
  const label = getConnector(source)?.label ?? source
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <cp.Icon className={cn("size-3.5", cp.color)} weight="fill" /> {label}
    </span>
  )
}

export function OriginBadge({ w }: { w: WorkObject }) {
  const m = ORIGIN_META[originOf(w)]
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <ConnectorBadge source={w.source} />
      <span className="text-muted-foreground/40">·</span>
      <span className={m.className} title={m.hint}>
        {m.label}
      </span>
    </span>
  )
}
