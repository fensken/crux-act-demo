"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  ArrowRightIcon,
  ArrowSquareOutIcon,
  BellIcon,
  BrowsersIcon,
  CalendarBlankIcon,
  CheckIcon,
  CompassIcon,
  EnvelopeSimpleIcon,
  LightningIcon,
  ListChecksIcon,
  PaperPlaneTiltIcon,
  RobotIcon,
  TrayIcon,
  UserSwitchIcon,
} from "@phosphor-icons/react"

import { bucketOf } from "crux-act"

import { IntentBadge, PriorityBadge, StatusBadge } from "@/components/crux/badges"
import { ForBuilders } from "@/components/crux/for-builders"
import { useUiDialogs } from "@/components/crux/ui-dialogs"
import { Reveal } from "@/components/motion"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { connectorPresentation } from "@/lib/crux/presentation"
import { pickTemplate, SIM_CHANNELS } from "@/lib/crux/simulate"
import { useStore } from "@/lib/store/store-context"
import { cn } from "@/lib/utils"

function Step({
  n,
  icon: Icon,
  title,
  plain,
  builder,
  children,
}: {
  n: number
  icon: React.ComponentType<{ className?: string }>
  title: string
  plain: React.ReactNode
  builder?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <Reveal>
      <Card id={`step-${n}`} className="scroll-mt-20 overflow-hidden transition-shadow hover:shadow-sm">
        <CardContent className="flex gap-4 p-5">
          <div className="flex flex-col items-center gap-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-600 text-sm font-semibold text-white shadow-sm shadow-rose-500/30">
              {n}
            </span>
            <span className="w-px flex-1 bg-gradient-to-b from-border to-transparent" />
          </div>
          <div className="flex-1 space-y-3 pb-1">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-md bg-rose-500/10 text-rose-500">
                <Icon className="size-3.5" />
              </span>
              <h3 className="font-semibold tracking-tight">{title}</h3>
            </div>
            <p className="text-sm text-pretty text-muted-foreground">{plain}</p>
            {children}
            {builder ? (
              <ForBuilders summary="How it's built">
                <p className="text-xs leading-relaxed text-muted-foreground">{builder}</p>
              </ForBuilders>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </Reveal>
  )
}

/** The pitch in one picture: the same message, as prose vs. as ACT. */
function BeforeAfter() {
  return (
    <Reveal>
      <section id="why" className="scroll-mt-20 space-y-3">
        <div className="relative grid gap-4 lg:grid-cols-2">
          {/* Before — an inbox */}
          <div className="flex flex-col rounded-xl border bg-muted/30 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <EnvelopeSimpleIcon className="size-4" /> What your inbox gives you
            </div>
            <div className="flex-1 space-y-2 rounded-lg border bg-background p-3.5">
              <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  From <span className="font-medium text-foreground">Maya Chen</span>
                </span>
                <span>9:12 AM</span>
              </div>
              <div className="text-sm font-medium">Re: Re: Fwd: Q3 launch plan</div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Hey! Sorry for the long thread. Leadership wants movement on the launch plan — I think we
                were mostly aligned after Tuesday&rsquo;s sync? The deck is linked below. If it looks good,
                could you sign off, ideally before the Friday checkpoint? Otherwise we slip the date. Thanks!!
              </p>
            </div>
            <p className="mt-3 text-xs text-muted-foreground italic">
              What&rsquo;s needed? How urgent? By when? It&rsquo;s in there — somewhere. You have to read all
              of it to find out.
            </p>
          </div>

          {/* After — the board */}
          <div className="flex flex-col rounded-xl border border-rose-500/25 bg-rose-500/[0.03] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              <TrayIcon className="size-4" /> The same message, on ACT
            </div>
            <div className="flex-1 space-y-3 rounded-lg border bg-background p-3.5 shadow-xs">
              <div className="text-sm font-semibold">Approve the Q3 launch plan</div>
              <div className="flex flex-wrap gap-1.5">
                <IntentBadge type="decision" />
                <PriorityBadge priority="high" />
                <StatusBadge status="new" />
              </div>
              <div className="space-y-1.5">
                {["Review the deck", "Approve or request changes"].map((s) => (
                  <div key={s} className="flex items-center gap-2 text-sm">
                    <span className="flex size-4 items-center justify-center rounded-[5px] border border-rose-500/50" />
                    {s}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarBlankIcon className="size-3.5" /> due Friday
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground italic">
              What it is, how urgent, what to do, and by when — declared up front. No decoding.
            </p>
          </div>

          {/* connector arrow on large screens */}
          <span className="absolute top-1/2 left-1/2 hidden size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-background text-rose-500 shadow-sm lg:flex">
            <ArrowRightIcon className="size-4" weight="bold" />
          </span>
        </div>
      </section>
    </Reveal>
  )
}

export default function GuidePage() {
  const { currentAccount, accounts, joinAs, receiveExternal } = useStore()
  const { openCompose } = useUiDialogs()
  const router = useRouter()
  const seq = React.useRef(0)

  const me = currentAccount
  const other = accounts.find((a) => a.id !== me?.id)

  function simulate(channelId: string) {
    if (!me) return
    const ch = SIM_CHANNELS.find((c) => c.id === channelId)
    if (!ch) return
    const res = receiveExternal(me.id, ch.id, pickTemplate(ch, seq.current++))
    if (res.ok && res.work) {
      const view = bucketOf(res.work)
      toast.success(`New ${ch.label} message`, { description: "Opening it on your board." })
      router.push(`/board?view=${view}&id=${res.work.id}`)
    }
  }

  function switchToOther() {
    if (!other) return
    joinAs(other.id)
    toast.success(`Now signed in as ${other.name}`)
    router.push("/board?view=today")
  }

  function openSecondTab() {
    if (typeof window !== "undefined") window.open(`${window.location.origin}/`, "_blank")
  }

  return (
    <>
      <PageHeader title="Start here" description="The whole idea in a one-minute tour" />
      <div className="mx-auto w-full max-w-2xl space-y-5 p-4 pb-28 sm:p-6">
        {/* Intro */}
        <Reveal>
          <div className="rounded-xl border bg-gradient-to-br from-rose-500/10 via-transparent to-rose-400/10 p-5">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CompassIcon className="size-4 text-rose-500" /> You&rsquo;re signed in as{" "}
              <span className="font-semibold">{me?.name ?? "…"}</span>
            </div>
            <p className="mt-2 text-sm text-pretty text-muted-foreground">
              Email and chat hand you prose and make <em>you</em> work out what to do with it.{" "}
              <strong className="text-foreground">ACT</strong> flips that: every message arrives already
              structured, so you get a ranked list of what needs you — and you act in one click.
            </p>
          </div>
        </Reveal>

        <BeforeAfter />

        <Step
          n={1}
          icon={ListChecksIcon}
          title="Your board is what needs you"
          plain="It's not an inbox — it's a smart to-do list built from your messages. Items sort themselves into Today (act now), Waiting (blocked on someone), Later (low priority), and Done. Nothing urgent gets buried under newsletters."
          builder={
            <>
              Work Objects are bucketed by <code className="font-mono">bucketOf()</code> from status + priority;{" "}
              <code className="font-mono">itemsForView()</code> / <code className="font-mono">countsByView()</code>{" "}
              power the views.
            </>
          }
        />

        <Step
          n={2}
          icon={LightningIcon}
          title="Receive a message"
          plain="Pretend someone messages you on a real channel. Pick one — it arrives, gets read for you, and lands on your board already sorted by what it is and how urgent."
          builder={
            <>
              Each flows through <code className="font-mono">ingestEnvelope()</code>; for plain text the{" "}
              <code className="font-mono">heuristicClassifier</code> infers intent + priority (swap in an LLM via{" "}
              <code className="font-mono">opts.classify</code>).
            </>
          }
        >
          <div className="flex flex-wrap gap-2">
            {SIM_CHANNELS.slice(0, 5).map((ch) => {
              const cp = connectorPresentation(ch.id)
              return (
                <Button key={ch.id} size="sm" variant="outline" onClick={() => simulate(ch.id)}>
                  <cp.Icon className={cn("size-4", cp.color)} weight="fill" /> {ch.label}
                </Button>
              )
            })}
          </div>
        </Step>

        <Step
          n={3}
          icon={CheckIcon}
          title="Read it at a glance"
          plain="Every ACT message answers four questions up front, so you never have to decode prose:"
          builder={
            <>
              The canonical <code className="font-mono">ActMessage</code> — open any item&rsquo;s &ldquo;As
              ACT&rdquo; tab for the exact JSON apps exchange.
            </>
          }
        >
          <div className="space-y-2 rounded-lg border p-3">
            <Field badge={<IntentBadge type="decision" />} label="Intent" desc="What kind of message — a task, a request, a decision, or an update." />
            <Field badge={<PriorityBadge priority="high" />} label="Priority" desc="How much it matters — low, medium, high." />
            <Field badge={<StatusBadge status="waiting" />} label="Status" desc="Where it stands — new, actionable, in progress, waiting, done." />
            <Field
              badge={
                <span className="inline-flex items-center gap-1 rounded-md border bg-muted px-1.5 py-0.5 text-xs">
                  <ListChecksIcon className="size-3.5" /> Steps
                </span>
              }
              label="Action"
              desc="What to actually do — an explicit checklist with a due date."
            />
          </div>
        </Step>

        <Step
          n={4}
          icon={BellIcon}
          title="Act on it — in one click"
          plain="Open an item and respond. Replies are typed — Answer, Decision, Acknowledge, Delegate, Decline — so the thread moves to the right state automatically, on both sides. You can also Complete, Snooze, or Nudge."
          builder={
            <>
              <code className="font-mono">buildReplyMessage()</code> sets the thread status;{" "}
              <code className="font-mono">applyAndAdvance()</code> moves you to the next item;{" "}
              <code className="font-mono">dispatch()</code> delivers back through the channel&rsquo;s capabilities.
            </>
          }
        >
          <Button size="sm" variant="outline" onClick={() => router.push("/board?view=today")}>
            Open my board
          </Button>
        </Step>

        <Step
          n={5}
          icon={PaperPlaneTiltIcon}
          title={`Send a message to ${other?.name ?? "someone"}`}
          plain="Use Compose (or the floating button, bottom-right). Declare the fields yourself for perfect clarity, or just type naturally and let ACT figure them out."
          builder={
            <>
              Input is validated by <code className="font-mono">parseEnvelope()</code> (the trust boundary)
              before <code className="font-mono">ingestEnvelope()</code> normalizes it.
            </>
          }
        >
          <Button
            size="sm"
            className="border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white"
            onClick={openCompose}
          >
            <PaperPlaneTiltIcon weight="bold" /> Open Compose
          </Button>
        </Step>

        <Step
          n={6}
          icon={UserSwitchIcon}
          title="Now be the other person"
          plain={`After you send, see it arrive. Switch to ${other?.name ?? "the other account"} here, or open a second tab and sign in as them — a message sent in one tab shows up in the other instantly.`}
          builder={
            <>
              Shared state in <code className="font-mono">localStorage</code> + a{" "}
              <code className="font-mono">BroadcastChannel</code> sync tabs live; the current account is per-tab.
            </>
          }
        >
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={switchToOther}>
              <UserSwitchIcon /> Switch to {other?.name?.split(" ")[0] ?? "them"}
            </Button>
            <Button size="sm" variant="outline" onClick={openSecondTab}>
              <BrowsersIcon /> Open a second tab
            </Button>
          </div>
        </Step>

        {/* Builders */}
        <Reveal>
          <Card className="border-dashed">
            <CardContent className="space-y-3 p-5">
              <div className="flex items-center gap-2">
                <RobotIcon className="size-4 text-muted-foreground" />
                <h3 className="font-semibold tracking-tight">ACT is independent — build new things on it</h3>
              </div>
              <p className="text-sm text-pretty text-muted-foreground">
                ACT doesn&rsquo;t live inside any channel. Build something <strong>native</strong> on it (apps
                POST an envelope, agents register one tool, humans read the board — all first-class), or{" "}
                <strong>bridge</strong> an existing channel like Gmail or Slack onto it. Explore the technical
                surfaces:
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { href: "/playground", label: "Playground" },
                    { href: "/connectors", label: "Connectors" },
                    { href: "/agents", label: "AI Agents" },
                    { href: "/protocol", label: "Protocol" },
                  ] as const
                ).map((l) => (
                  <Button key={l.href} size="sm" variant="outline" onClick={() => router.push(l.href)}>
                    {l.label} <ArrowSquareOutIcon className="size-3.5 opacity-60" />
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </>
  )
}

function Field({ badge, label, desc }: { badge: React.ReactNode; label: string; desc: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-28 shrink-0">{badge}</div>
      <div className="text-sm">
        <span className="font-medium">{label}</span> <span className="text-muted-foreground">— {desc}</span>
      </div>
    </div>
  )
}
