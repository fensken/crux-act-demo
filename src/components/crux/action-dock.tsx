"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { EnvelopeSimpleIcon, PencilSimpleIcon } from "@phosphor-icons/react"
import { motion } from "motion/react"
import { bucketOf } from "crux-act"

import { SPRING } from "@/components/motion"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useUiDialogs } from "@/components/crux/ui-dialogs"
import { connectorPresentation } from "@/lib/crux/presentation"
import { pickTemplate, SIM_CHANNELS } from "@/lib/crux/simulate"
import { useStore } from "@/lib/store/store-context"
import { cn } from "@/lib/utils"

/** Floating Compose + Receive dock, present on every dashboard page. */
export function ActionDock() {
  const { currentAccount, receiveExternal } = useStore()
  const { openCompose } = useUiDialogs()
  const router = useRouter()
  const seq = React.useRef(0)

  if (!currentAccount) return null
  const acct = currentAccount

  const simulate = (channelId: string) => {
    const ch = SIM_CHANNELS.find((c) => c.id === channelId)
    if (!ch) return
    const t = pickTemplate(ch, seq.current++)
    const res = receiveExternal(acct.id, ch.id, t)
    if (res.ok && res.work) {
      const view = bucketOf(res.work)
      toast.success(`New ${ch.label} message`, { description: `From ${t.sender.name} — opening it now.` })
      router.push(`/board?view=${view}&id=${res.work.id}`)
    } else {
      toast.error("Couldn't add that message", { description: res.error })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ ...SPRING, delay: 0.15 }}
      className="fixed right-5 bottom-5 z-30 flex flex-col items-end gap-3"
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="sm"
              className="rounded-full bg-background/80 shadow-md backdrop-blur"
            />
          }
        >
          <EnvelopeSimpleIcon weight="fill" className="text-amber-500" /> Receive
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top" className="min-w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Get an example message from…</DropdownMenuLabel>
            {SIM_CHANNELS.map((ch) => {
              const cp = connectorPresentation(ch.id)
              return (
                <DropdownMenuItem key={ch.id} onClick={() => simulate(ch.id)}>
                  <cp.Icon className={cn("size-4", cp.color)} weight="fill" /> {ch.label}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        size="lg"
        onClick={openCompose}
        className="rounded-full border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-500/25 transition-transform hover:scale-[1.03] hover:from-rose-500 hover:to-rose-600"
      >
        <PencilSimpleIcon weight="bold" /> Compose
      </Button>
    </motion.div>
  )
}
