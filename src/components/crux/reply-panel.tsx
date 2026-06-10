"use client"

import * as React from "react"
import { toast } from "sonner"
import { REPLY_INTENTS, replyIntentMeta, type ReplyIntent, type WorkObject } from "crux-act"

import { StatusBadge } from "@/components/crux/badges"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useStore } from "@/lib/store/store-context"

export function ReplyPanel({ work, onReplied }: { work: WorkObject; onReplied?: () => void }) {
  const { currentAccount, reply } = useStore()
  const [intent, setIntent] = React.useState<ReplyIntent>("answer")
  const [body, setBody] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const meta = replyIntentMeta(intent)

  async function send() {
    if (!currentAccount) return
    setSending(true)
    const text = body.trim() || meta.hint
    const r = await reply(currentAccount.id, work, intent, text)
    setSending(false)
    setBody("")
    if (r.dispatch.ok) {
      toast.success(r.deliveredTo ? `Reply delivered to ${r.deliveredTo}` : "Reply sent", {
        description: r.dispatch.message,
      })
    } else {
      toast.warning("Reply saved — this channel can't deliver it", { description: r.dispatch.message })
    }
    onReplied?.()
  }

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1.5 text-xs font-medium text-muted-foreground">
          How are you responding? Your choice updates the conversation automatically.
        </div>
        <div className="flex flex-wrap gap-1.5">
          {REPLY_INTENTS.map((ri) => (
            <Button
              key={ri.id}
              type="button"
              size="sm"
              variant={ri.id === intent ? "default" : "outline"}
              onClick={() => setIntent(ri.id)}
            >
              {ri.label}
            </Button>
          ))}
        </div>
      </div>
      <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        {meta.hint} · moves it to <StatusBadge status={meta.sets} />
      </p>
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        placeholder={`Write your ${meta.label.toLowerCase()}…`}
      />
      <div className="flex justify-end">
        <Button onClick={send} disabled={sending}>
          Send {meta.label}
        </Button>
      </div>
    </div>
  )
}
