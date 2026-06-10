"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { BellIcon, CompassIcon, LightningIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react"

import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useStore } from "@/lib/store/store-context"

const KEY = "crux-act:welcomed:v1"

const POINTS = [
  { Icon: LightningIcon, text: "Receive — tap Receive (bottom-right) to get a message from Slack, Gmail, and more." },
  { Icon: BellIcon, text: "Act — open an item to reply, mark it done, snooze it, or send a reminder." },
  { Icon: PaperPlaneTiltIcon, text: "Send — Compose a message to the other person, then switch accounts to see it arrive." },
]

export function WelcomeDialog() {
  const { hydrated, currentAccount } = useStore()
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    if (!hydrated || !currentAccount || pathname !== "/board") return
    try {
      if (!window.localStorage.getItem(KEY)) {
        // First visit — greet once.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setOpen(true)
      }
    } catch {
      /* storage unavailable */
    }
  }, [hydrated, currentAccount, pathname])

  function dismiss() {
    try {
      window.localStorage.setItem(KEY, "1")
    } catch {
      /* ignore */
    }
    setOpen(false)
  }

  if (!currentAccount) return null
  const firstName = currentAccount.name.split(" ")[0]

  return (
    <Dialog open={open} onOpenChange={(o) => !o && dismiss()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <Logo className="mb-1 size-10" />
          <DialogTitle className="text-xl">Welcome, {firstName} 👋</DialogTitle>
          <DialogDescription>
            This is your ACT board — a ranked list of <strong>what actually needs you</strong>, not an inbox to
            read. Every message already says what it is, how urgent it is, and what to do.
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-2.5">
          {POINTS.map((p) => (
            <li key={p.text} className="flex items-start gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-muted">
                <p.Icon className="size-3.5" />
              </span>
              <span className="text-sm text-muted-foreground">{p.text}</span>
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button variant="outline" onClick={dismiss}>
            Explore on my own
          </Button>
          <Button
            className="border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white"
            onClick={() => {
              dismiss()
              router.push("/guide")
            }}
          >
            <CompassIcon weight="bold" /> Take the 1-min tour
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
