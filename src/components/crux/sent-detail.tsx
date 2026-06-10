"use client"

import {
  ArrowSquareOutIcon,
  CalendarBlankIcon,
  LinkIcon,
  ListChecksIcon,
  PaperPlaneTiltIcon,
} from "@phosphor-icons/react"
import type { ActMessage } from "crux-act"

import { ActJsonView } from "@/components/crux/act-json-view"
import { IntentBadge, PriorityBadge, StatusBadge } from "@/components/crux/badges"
import { ForBuilders } from "@/components/crux/for-builders"
import { Stagger, StaggerItem } from "@/components/motion"
import { formatDateTime, formatDue } from "@/lib/crux/format"

/** Read-only detail for a message in the account's Sent log (an ActMessage). */
export function SentDetail({ msg }: { msg: ActMessage }) {
  const steps = msg.action?.steps ?? []
  const due = formatDue(msg.action?.dueAt)
  const links = msg.links ?? []

  return (
    <Stagger className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4 pb-28 sm:p-6 sm:pb-28">
      <StaggerItem className="space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <PaperPlaneTiltIcon className="size-3.5 text-rose-500" weight="fill" /> You sent this
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{msg.summary}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <IntentBadge type={msg.intent} />
          <PriorityBadge priority={msg.priority} />
          <StatusBadge status={msg.status} />
        </div>
        <div className="text-sm text-muted-foreground">
          To <span className="font-medium text-foreground">{msg.recipient.name}</span>
          {msg.recipient.handle ? <span> · {msg.recipient.handle}</span> : null}
          <span className="px-1.5">·</span>
          {formatDateTime(msg.createdAt)}
        </div>
      </StaggerItem>

      {steps.length > 0 ? (
        <StaggerItem className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="mb-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ListChecksIcon className="size-4 text-rose-500" /> Action steps
            </div>
            {due ? (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarBlankIcon className="size-3.5" /> due {due}
              </span>
            ) : null}
          </div>
          <div className="space-y-1.5">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2.5 text-sm">
                <span className="flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-input text-[10px] tabular-nums text-muted-foreground">
                  {i + 1}
                </span>
                {s}
              </div>
            ))}
          </div>
        </StaggerItem>
      ) : null}

      <StaggerItem>
        <div className="rounded-xl border bg-muted/30 p-3 text-sm whitespace-pre-wrap">{msg.body}</div>
        {steps.length === 0 && due ? (
          <div className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarBlankIcon className="size-4" /> Due {due}
          </div>
        ) : null}
      </StaggerItem>

      {links.length > 0 ? (
        <StaggerItem className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <LinkIcon className="size-4 text-rose-500" /> Links
          </div>
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-fit items-center gap-1.5 text-sm text-primary hover:underline"
              >
                {l.label ?? l.url}
                <ArrowSquareOutIcon className="size-3 opacity-60" />
              </a>
            ))}
          </div>
        </StaggerItem>
      ) : null}

      <StaggerItem>
        <ForBuilders summary="For builders — the ACT message you sent">
          <p className="text-xs leading-relaxed text-muted-foreground">
            A reply or compose becomes a canonical <code className="font-mono">ActMessage</code> (via{" "}
            <code className="font-mono">buildReplyMessage</code> / <code className="font-mono">toActMessage</code>) —
            the exact payload an ACT-native app exchanges.
          </p>
          <ActJsonView value={msg} label="ActMessage" />
        </ForBuilders>
      </StaggerItem>
    </Stagger>
  )
}
