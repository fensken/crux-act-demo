"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRightIcon,
  ChatCircleDotsIcon,
  CheckIcon,
  CompassIcon,
  DiscordLogoIcon,
  EnvelopeSimpleIcon,
  FlaskIcon,
  type Icon,
  ScalesIcon,
  SlackLogoIcon,
  TrayIcon,
  WhatsappLogoIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Logo } from "@/components/brand/logo"
import { PageIntro } from "@/components/crux/page-intro"
import { Section } from "@/components/crux/section"
import { SelectField } from "@/components/crux/select-field"
import { FadeIn } from "@/components/motion"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

interface Pair {
  /** What happens on the existing channel. */
  problem: string
  /** What ACT does instead. */
  fix: string
}

interface Channel {
  id: string
  label: string
  Icon: Icon
  color: string
  tagline: string
  pairs: Pair[]
}

const CHANNELS: Channel[] = [
  {
    id: "email",
    label: "Email",
    Icon: EnvelopeSimpleIcon,
    color: "text-sky-500",
    tagline: "Built for letters, not action. The one thing you need to do is buried in paragraph three.",
    pairs: [
      { problem: "You read the whole thread to find the actual ask.", fix: "The ask is a checklist at the top — nothing to dig for." },
      { problem: "Everything looks equally bold until you open it.", fix: "Priority is declared, so the board ranks it for you." },
      { problem: "“Re: Re: Fwd:” hides where things actually stand.", fix: "Status is a shared field — new, waiting, or done." },
      { problem: "A reply is just more prose; did anyone commit?", fix: "Replies are typed — Answer, Decision, Decline — and update the thread." },
    ],
  },
  {
    id: "messages",
    label: "Text messages",
    Icon: ChatCircleDotsIcon,
    color: "text-teal-500",
    tagline: "Fast to send, impossible to track. Asks scroll out of sight within minutes.",
    pairs: [
      { problem: "Requests vanish up the chat the moment they arrive.", fix: "Every ask becomes a tracked item on your board." },
      { problem: "No subject, no priority, no due date — just bubbles.", fix: "What it is, how urgent, and when it's due are real fields." },
      { problem: "“Did you do the thing?” “…what thing?”", fix: "The thing is an explicit checklist with a status." },
      { problem: "Group chats bury action items under “k” and 👍.", fix: "Action items surface; the chatter stays out of the way." },
    ],
  },
  {
    id: "slack",
    label: "Slack",
    Icon: SlackLogoIcon,
    color: "text-fuchsia-500",
    tagline: "Great for chatter, bad for accountability. Important asks scroll away in an hour.",
    pairs: [
      { problem: "A request disappears up the channel by lunchtime.", fix: "Asks persist as ranked work, not a passing message." },
      { problem: "@here is the only urgency signal — and it's abused.", fix: "Priority is a real field, not a louder ping." },
      { problem: "The same task lives in a thread, a DM, and a channel.", fix: "One canonical item with one shared status." },
      { problem: "A 👍 isn't a commitment or a deadline.", fix: "Typed replies plus an explicit due date." },
    ],
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    Icon: WhatsappLogoIcon,
    color: "text-green-500",
    tagline: "Personal and work blur together — the launch sign-off sits right under a meme.",
    pairs: [
      { problem: "Work asks get lost between photos and forwards.", fix: "Work is structured and separated from the noise." },
      { problem: "No way to mark something done or still pending.", fix: "Shared status: in progress, waiting, done." },
      { problem: "Voice notes and “can you…” with no deadline.", fix: "Each ask carries a checklist and a due date." },
      { problem: "A read receipt doesn't mean it's handled.", fix: "“Done” is a real state, set by a typed reply." },
    ],
  },
  {
    id: "discord",
    label: "Discord",
    Icon: DiscordLogoIcon,
    color: "text-indigo-500",
    tagline: "Designed for community chat. Real asks drown in #general alongside the bots.",
    pairs: [
      { problem: "Requests sink under chatter in busy channels.", fix: "Asks become ranked board items, not lost messages." },
      { problem: "No owner, no priority, no due date.", fix: "Recipient, priority, and deadline are all declared." },
      { problem: "Bots spam alerts with zero structure.", fix: "Automated senders POST structured, capability-gated work." },
      { problem: "A reaction stands in for a real decision.", fix: "A decision is a typed reply that closes the thread." },
    ],
  },
]

// Scorecard — phrased so the ✗ for chat apps is plainly fair: these are about
// doing the work *automatically/structurally*, not whether you can type it by hand.
const CAPABILITIES = [
  "Tells you what it is — automatically",
  "Ranks by urgency for you",
  "Tracks the deadline",
  "Shows a status both sides share",
  "Turns a reply into a real decision",
  "Hands you a to-do list, not a feed",
]

export default function ComparePage() {
  const router = useRouter()
  const [channelId, setChannelId] = React.useState("email")
  const active = CHANNELS.find((c) => c.id === channelId) ?? CHANNELS[0]

  return (
    <>
      <PageHeader title="Compare" description="Where today's channels fall short — and what ACT fixes" />
      <FadeIn className="mx-auto w-full max-w-4xl space-y-12 p-4 pb-28 sm:p-6">
        <PageIntro
          icon={ScalesIcon}
          eyebrow="Compare"
          title="Every app moves messages. ACT moves work."
          lede={
            <>
              Email, texts, Slack — they&rsquo;re brilliant at delivering words and useless at telling you what
              to <em>do</em> with them. Pick a channel below and see exactly where it leaves you guessing, and
              how ACT closes the gap.
            </>
          }
        />

        <Section
          id="compare"
          title="Side by side"
          description="Choose a channel you use today. On the left is what it leaves you with; on the right, what the same message looks like on ACT."
        >
          <Card>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-medium">Compare ACT with</span>
                <SelectField
                  className="w-52"
                  value={channelId}
                  onChange={setChannelId}
                  options={CHANNELS.map((c) => ({
                    value: c.id,
                    label: (
                      <span className="flex items-center gap-2">
                        <c.Icon className={cn("size-4", c.color)} weight="fill" /> {c.label}
                      </span>
                    ),
                  }))}
                />
              </div>

              <FadeIn key={active.id} className="space-y-4">
                <div className="flex items-start gap-2.5 rounded-lg border bg-muted/30 p-3">
                  <active.Icon className={cn("mt-0.5 size-5 shrink-0", active.color)} weight="fill" />
                  <p className="text-sm text-pretty text-muted-foreground">{active.tagline}</p>
                </div>

                {/* Column headers */}
                <div className="hidden gap-3 sm:grid sm:grid-cols-[1fr_auto_1fr]">
                  <div className="flex items-center gap-1.5 px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <active.Icon className={cn("size-3.5", active.color)} weight="fill" /> On {active.label}
                  </div>
                  <div className="w-5" />
                  <div className="flex items-center gap-1.5 px-1 text-xs font-semibold tracking-wide text-rose-600 uppercase dark:text-rose-400">
                    <Logo className="size-3.5" /> On ACT
                  </div>
                </div>

                <div className="space-y-3">
                  {active.pairs.map((p, i) => (
                    <div
                      key={i}
                      className="grid items-stretch overflow-hidden rounded-xl border sm:grid-cols-[1fr_auto_1fr]"
                    >
                      <div className="flex items-start gap-2.5 bg-muted/30 p-3.5">
                        <XIcon className="mt-0.5 size-4 shrink-0 text-red-500" weight="bold" />
                        <span className="text-sm text-pretty">{p.problem}</span>
                      </div>
                      <div className="flex items-center justify-center bg-border/40 px-2 py-1 sm:py-0">
                        <ArrowRightIcon className="size-4 rotate-90 text-muted-foreground/60 sm:rotate-0" weight="bold" />
                      </div>
                      <div className="flex items-start gap-2.5 bg-rose-500/[0.05] p-3.5">
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-rose-500" weight="bold" />
                        <span className="text-sm text-pretty">{p.fix}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </FadeIn>
            </CardContent>
          </Card>
        </Section>

        <Section
          id="scorecard"
          title="Scorecard"
          description="The same gaps, across every channel at once. ACT is the only column built to do these for you."
        >
          <Card>
            <CardContent className="space-y-3">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-44">Can it…</TableHead>
                      {CHANNELS.map((c) => (
                        <TableHead key={c.id} className="text-center">
                          <span className="flex flex-col items-center gap-1">
                            <c.Icon className={cn("size-4", c.color)} weight="fill" />
                            <span className="text-[10px] font-normal text-muted-foreground">{c.label}</span>
                          </span>
                        </TableHead>
                      ))}
                      <TableHead className="rounded-t-lg bg-rose-500/10 text-center">
                        <span className="flex flex-col items-center gap-1">
                          <Logo className="size-4" />
                          <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">ACT</span>
                        </span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {CAPABILITIES.map((cap) => (
                      <TableRow key={cap}>
                        <TableCell className="text-sm text-pretty">{cap}</TableCell>
                        {CHANNELS.map((c) => (
                          <TableCell key={c.id} className="text-center">
                            <XIcon className="mx-auto size-4 text-muted-foreground/35" />
                          </TableCell>
                        ))}
                        <TableCell className="bg-rose-500/[0.06] text-center">
                          <CheckIcon className="mx-auto size-4 text-rose-500" weight="bold" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <p className="text-xs text-pretty text-muted-foreground">
                Sure — you can <em>type</em> a deadline into any of these. But nothing can read it, rank it, or
                remind you, and the other side never sees a shared status. ACT makes each one a real field that
                apps, agents, and people all act on.
              </p>
            </CardContent>
          </Card>
        </Section>

        <Section
          id="bottom-line"
          title="The bottom line"
          description="Every tool above moves prose and leaves you to reverse-engineer the work. ACT carries the work itself."
        >
          <Card className="overflow-hidden">
            <CardContent className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-muted/30 p-4">
                  <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Today
                  </div>
                  <p className="mt-1.5 text-sm text-pretty">
                    The message is prose. <strong>You</strong> are the parser — figuring out what it is, how
                    urgent it is, and what to do, every single time.
                  </p>
                </div>
                <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.05] p-4">
                  <div className="text-xs font-semibold tracking-wide text-rose-600 uppercase dark:text-rose-400">
                    With ACT
                  </div>
                  <p className="mt-1.5 text-sm text-pretty">
                    The message describes itself. Humans, apps, and AI agents all read the same structured
                    work — and act on it in one click.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  className="border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white"
                  onClick={() => router.push("/guide")}
                >
                  <CompassIcon weight="bold" /> See how it works
                </Button>
                <Button variant="outline" onClick={() => router.push("/board?view=today")}>
                  <TrayIcon /> Open a live board
                </Button>
                <Button variant="outline" onClick={() => router.push("/playground")}>
                  <FlaskIcon /> Try it yourself
                </Button>
              </div>
            </CardContent>
          </Card>
        </Section>
      </FadeIn>
    </>
  )
}
