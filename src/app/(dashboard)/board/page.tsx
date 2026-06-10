"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { ArrowsClockwiseIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react"
import { bucketOf } from "crux-act"
import { itemsForView } from "crux-act/board"
import type { ViewId } from "crux-act"

import { useBoardFilters } from "@/components/crux/board-filter-context"
import { useUiDialogs } from "@/components/crux/ui-dialogs"
import { SentDetail } from "@/components/crux/sent-detail"
import { WorkDetail } from "@/components/crux/work-detail"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { filterItems } from "@/lib/crux/filters"
import { connectorPresentation, VIEW_ICON, VIEW_LIST } from "@/lib/crux/presentation"
import { pickTemplate, SIM_CHANNELS } from "@/lib/crux/simulate"
import { useStore } from "@/lib/store/store-context"
import { cn } from "@/lib/utils"

function ReceivedView() {
  const { board, currentAccount, drainHttp, receiveExternal } = useStore()
  const { filters } = useBoardFilters()
  const { openCompose } = useUiDialogs()
  const searchParams = useSearchParams()
  const router = useRouter()
  const seq = React.useRef(0)

  const view = (searchParams.get("view") as ViewId) ?? "today"
  const id = searchParams.get("id")
  const activeView = VIEW_LIST.find((v) => v.id === view) ?? VIEW_LIST[0]
  const items = filterItems(itemsForView(board, activeView.id), filters)
  const selected = items.find((i) => i.id === id) ?? board.find((i) => i.id === id) ?? items[0] ?? null

  // Keep ?id pointed at a real item in this view.
  React.useEffect(() => {
    if (!id && items[0]) {
      router.replace(`/board?view=${activeView.id}&id=${items[0].id}`)
    }
  }, [id, items, activeView.id, router])

  // Auto-drain the HTTP ingest endpoint so curl / agent posts land on the board.
  React.useEffect(() => {
    if (!currentAccount) return
    const timer = setInterval(async () => {
      const n = await drainHttp(currentAccount.id)
      if (n > 0) toast.success(`${n} new message${n === 1 ? "" : "s"} via /api/v1/ingest`)
    }, 6000)
    return () => clearInterval(timer)
  }, [currentAccount, drainHttp])

  function select(nextId: string | null) {
    router.replace(`/board?view=${activeView.id}${nextId ? `&id=${nextId}` : ""}`)
  }

  async function drain() {
    if (!currentAccount) return
    const n = await drainHttp(currentAccount.id)
    if (n > 0) toast.success(`Drained ${n} message${n === 1 ? "" : "s"} from /api/v1/ingest`)
    else toast.info("No pending messages on the ingest endpoint")
  }

  function simulate(channelId: string) {
    if (!currentAccount) return
    const ch = SIM_CHANNELS.find((c) => c.id === channelId)
    if (!ch) return
    const t = pickTemplate(ch, seq.current++)
    const res = receiveExternal(currentAccount.id, ch.id, t)
    if (res.ok && res.work) {
      const view = bucketOf(res.work)
      toast.success(`New ${ch.label} message`, { description: `From ${t.sender.name} — opening it now.` })
      router.replace(`/board?view=${view}&id=${res.work.id}`)
    }
  }

  const Icon = VIEW_ICON[activeView.id]

  return (
    <>
      <PageHeader title={activeView.title} description={activeView.description}>
        <Button
          size="sm"
          variant="outline"
          onClick={drain}
          title="Pull in messages sent to this board over the API (POST /api/v1/ingest)"
        >
          <ArrowsClockwiseIcon /> Check for new
        </Button>
      </PageHeader>

      {selected ? (
        <WorkDetail key={selected.id} work={selected} view={activeView.id} onSelect={select} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Icon className="size-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">Nothing in {activeView.title}</p>
            <p className="text-sm text-muted-foreground">{activeView.description}.</p>
          </div>
          <div className="space-y-2.5">
            <p className="text-xs text-muted-foreground">Receive a message from a channel — it sorts itself:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SIM_CHANNELS.slice(0, 4).map((ch) => {
                const cp = connectorPresentation(ch.id)
                return (
                  <Button key={ch.id} size="sm" variant="outline" onClick={() => simulate(ch.id)}>
                    <cp.Icon className={cn("size-4", cp.color)} weight="fill" /> {ch.label}
                  </Button>
                )
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              …or{" "}
              <button onClick={openCompose} className="font-medium text-primary hover:underline">
                compose a message
              </button>{" "}
              to the other account.
            </p>
          </div>
        </div>
      )}
    </>
  )
}

// ── Sent view — the account's sent ACT messages ───────────────────────────────
function SentView() {
  const { data, currentAccount } = useStore()
  const { openCompose } = useUiDialogs()
  const router = useRouter()
  const searchParams = useSearchParams()

  const sent = currentAccount ? data.sent[currentAccount.id] ?? [] : []
  const id = searchParams.get("id")
  const selected = sent.find((m) => m.id === id) ?? sent[0] ?? null
  const firstSentId = sent[0]?.id

  // Keep ?id pointed at a real sent message.
  React.useEffect(() => {
    if (!id && firstSentId) router.replace(`/board?view=sent&id=${firstSentId}`)
  }, [id, firstSentId, router])

  return (
    <>
      <PageHeader title="Sent" description="Messages you've sent" />
      {selected ? (
        <SentDetail key={selected.id} msg={selected} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <PaperPlaneTiltIcon className="size-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">Nothing sent yet</p>
            <p className="text-sm text-muted-foreground">
              Reply to an item or compose a message and it&rsquo;ll show up here.
            </p>
          </div>
          <Button
            size="sm"
            className="border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white"
            onClick={openCompose}
          >
            <PaperPlaneTiltIcon weight="bold" /> Compose a message
          </Button>
        </div>
      )}
    </>
  )
}

function BoardView() {
  const searchParams = useSearchParams()
  const isSent = (searchParams.get("view") ?? "today") === "sent"
  return isSent ? <SentView /> : <ReceivedView />
}

export default function BoardPage() {
  return (
    <React.Suspense fallback={null}>
      <BoardView />
    </React.Suspense>
  )
}
