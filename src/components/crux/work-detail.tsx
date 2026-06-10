"use client"

import * as React from "react"
import { toast } from "sonner"
import {
  ArrowBendUpLeftIcon,
  ArrowSquareOutIcon,
  BellIcon,
  CalendarBlankIcon,
  ChatsIcon,
  CheckIcon,
  HashIcon,
  LinkIcon,
  ListChecksIcon,
  MoonIcon,
  PaperclipIcon,
  PlayIcon,
} from "@phosphor-icons/react"
import { getConnector, toActMessage, type Status, type ViewId, type WorkObject } from "crux-act"

import { ActJsonView } from "@/components/crux/act-json-view"
import { IntentBadge, OriginBadge, PriorityBadge, StatusBadge } from "@/components/crux/badges"
import { ReplyDialog } from "@/components/crux/reply-dialog"
import { Stagger, StaggerItem } from "@/components/motion"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDateTime, formatDue } from "@/lib/crux/format"
import { useStore } from "@/lib/store/store-context"
import { party } from "@/lib/store/types"
import { cn } from "@/lib/utils"

export function WorkDetail({
  work,
  view,
  onSelect,
}: {
  work: WorkObject
  view: ViewId
  onSelect: (id: string | null) => void
}) {
  const { currentAccount, data, patchWork, toggleStep, triageAdvance, dispatchOutbound } = useStore()
  const [replyOpen, setReplyOpen] = React.useState(false)
  if (!currentAccount) return null
  const acct = currentAccount

  const steps = work.raw?.action?.steps ?? []
  const stepDone = data.progress?.[work.id] ?? []
  const doneCount = stepDone.filter((i) => i < steps.length).length
  const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 0
  const due = formatDue(work.raw?.action?.dueAt)
  const links = work.raw?.links ?? []
  const attachments = work.raw?.attachments ?? []
  const recipient = work.raw?.recipient
  const chat = work.raw?.chat
  const connector = getConnector(work.source)
  const actMessage = toActMessage(work, party(acct))
  // Replies you've sent on this thread (buildReplyMessage ids them `${work.id}-reply`).
  const replies = (data.sent[acct.id] ?? []).filter((m) => m.id === `${work.id}-reply`)

  function start() {
    patchWork(acct.id, work.id, { status: "in_progress" })
    toast.success("Marked in progress")
  }
  async function complete() {
    const next = triageAdvance(acct.id, view, work.id, { status: "done" })
    const r = await dispatchOutbound(work, "complete")
    toast.success("Completed", { description: r.message })
    onSelect(next)
  }
  async function snooze() {
    const next = triageAdvance(acct.id, view, work.id, { snoozed: true })
    const r = await dispatchOutbound(work, "snooze")
    toast.success("Snoozed to Later", { description: r.message })
    onSelect(next)
  }
  async function nudge() {
    const r = await dispatchOutbound(work, "nudge")
    if (r.ok) toast.success("Nudge sent", { description: r.message })
    else toast.warning("Can't nudge this channel", { description: r.message })
  }
  function afterReply() {
    onSelect(triageAdvance(acct.id, view, work.id, {}))
  }

  return (
    <Stagger className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4 pb-28 sm:p-6 sm:pb-28">
      <StaggerItem className="space-y-3">
        <OriginBadge w={work} />
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{work.title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <IntentBadge type={work.type} />
          <PriorityBadge priority={work.priority} />
          <StatusBadge status={work.status} />
          {work.actionRequired ? <span className="text-xs text-muted-foreground">· action required</span> : null}
        </div>
        <div className="text-sm text-muted-foreground">
          From <span className="font-medium text-foreground">{work.from}</span>
          {work.raw?.handle ? <span> · {work.raw.handle}</span> : null}
          {recipient?.name ? (
            <>
              <span className="px-1.5">→</span>
              <span className="font-medium text-foreground">{recipient.name}</span>
            </>
          ) : null}
          {chat ? (
            <span className="ml-1 inline-flex items-center gap-0.5">
              <HashIcon className="size-3" />
              {chat}
            </span>
          ) : null}
          <span className="px-1.5">·</span>
          {formatDateTime(work.timestamp)}
        </div>
      </StaggerItem>

      {steps.length > 0 ? (
        <StaggerItem className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="mb-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ListChecksIcon className="size-4 text-rose-500" /> Action steps
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              {due ? (
                <span className="flex items-center gap-1">
                  <CalendarBlankIcon className="size-3.5" /> due {due}
                </span>
              ) : null}
              <span className="font-medium tabular-nums text-foreground">
                {doneCount}/{steps.length} done
              </span>
            </div>
          </div>
          <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-rose-500 transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="-mx-2">
            {steps.map((s, i) => (
              <StepRow key={i} label={s} done={stepDone.includes(i)} onToggle={() => toggleStep(work.id, i)} />
            ))}
          </div>
        </StaggerItem>
      ) : (
        <StaggerItem>
          <p className="text-sm whitespace-pre-wrap text-muted-foreground">{work.content}</p>
          {due ? (
            <div className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarBlankIcon className="size-4" /> Due {due}
            </div>
          ) : null}
        </StaggerItem>
      )}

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

      {attachments.length > 0 ? (
        <StaggerItem className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <PaperclipIcon className="size-4 text-rose-500" /> Attachments
            <span className="font-normal text-muted-foreground">— referenced, not hosted</span>
          </div>
          <div className="flex flex-col gap-1">
            {attachments.map((a) => (
              <a
                key={a.name}
                href={a.url ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-fit items-center gap-1.5 text-sm hover:underline"
              >
                <span className="rounded border bg-muted px-1 py-0.5 font-mono text-[10px] uppercase">{a.kind}</span>
                {a.name}
                {a.size ? <span className="text-xs text-muted-foreground">{a.size}</span> : null}
              </a>
            ))}
          </div>
        </StaggerItem>
      ) : null}

      {replies.length > 0 ? (
        <StaggerItem className="space-y-2">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <ChatsIcon className="size-4 text-rose-500" /> Thread
            {actMessage.thread ? (
              <span className="font-normal text-muted-foreground">— {actMessage.thread}</span>
            ) : null}
          </div>
          <div className="space-y-2">
            <ThreadRow from={work.from} summary={work.title} body={work.content} status={work.status} />
            {[...replies].reverse().map((m, i) => (
              <ThreadRow key={i} from={acct.name} summary={m.summary} body={m.body} status={m.status} you />
            ))}
          </div>
        </StaggerItem>
      ) : null}

      <StaggerItem className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setReplyOpen(true)} title="Send a reply">
          <ArrowBendUpLeftIcon /> Reply
        </Button>
        {work.status !== "in_progress" && work.status !== "done" ? (
          <Button size="sm" variant="outline" onClick={start} title="Mark as in progress">
            <PlayIcon /> Start
          </Button>
        ) : null}
        {work.status !== "done" ? (
          <Button size="sm" variant="outline" onClick={complete} title="Mark as done">
            <CheckIcon /> Complete
          </Button>
        ) : null}
        {!work.snoozed && work.status !== "done" ? (
          <Button size="sm" variant="outline" onClick={snooze} title="Move to Later">
            <MoonIcon /> Snooze
          </Button>
        ) : null}
        <Button size="sm" variant="outline" onClick={nudge} title="Send the sender a reminder">
          <BellIcon /> Nudge
        </Button>
      </StaggerItem>

      <StaggerItem>
        <Tabs defaultValue="original" className="w-full">
          <TabsList>
            <TabsTrigger value="original">Original</TabsTrigger>
            <TabsTrigger value="act">As ACT</TabsTrigger>
          </TabsList>
          <TabsContent value="original" className="space-y-3 pt-4">
            <div className="text-xs text-muted-foreground">
              {connector?.label ?? work.source} ·{" "}
              {work.raw?.embeddedAct
                ? "the original message — its built-in structure is hidden here"
                : "the original message, exactly as it arrived"}
            </div>
            <div className="rounded-xl border bg-muted/30 p-3 text-sm whitespace-pre-wrap">
              {work.raw?.body || work.content}
            </div>
          </TabsContent>
          <TabsContent value="act" className="space-y-2 pt-4">
            <p className="text-xs text-muted-foreground">
              The canonical <code className="font-mono">ActMessage</code> via{" "}
              <code className="font-mono">toActMessage()</code> — exactly what an ACT-native app exchanges.
            </p>
            <ActJsonView value={actMessage} />
          </TabsContent>
        </Tabs>
      </StaggerItem>

      <ReplyDialog work={work} open={replyOpen} onOpenChange={setReplyOpen} onReplied={afterReply} />
    </Stagger>
  )
}

function StepRow({ label, done, onToggle }: { label: string; done: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={done}
      className="group flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent/60"
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors",
          done
            ? "border-rose-500 bg-rose-500 text-white"
            : "border-input group-hover:border-rose-500/60",
        )}
      >
        {done ? <CheckIcon className="size-3" weight="bold" /> : null}
      </span>
      <span className={cn("text-sm transition-colors", done && "text-muted-foreground line-through")}>{label}</span>
    </button>
  )
}

function ThreadRow({
  from,
  summary,
  body,
  status,
  you = false,
}: {
  from: string
  summary: string
  body: string
  status: Status
  you?: boolean
}) {
  return (
    <div className={cn("rounded-lg border p-3", you && "border-rose-500/30 bg-rose-500/[0.03]")}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">
          {from}
          {you ? <span className="font-normal text-muted-foreground"> · you</span> : null}
        </span>
        <StatusBadge status={status} />
      </div>
      <div className="mt-0.5 text-sm">{summary}</div>
      {body ? <p className="mt-1 text-sm whitespace-pre-wrap text-muted-foreground">{body}</p> : null}
    </div>
  )
}
