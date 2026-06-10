"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import {
  ArrowRightIcon,
  BrowsersIcon,
  DiscordLogoIcon,
  GithubLogoIcon,
  GoogleLogoIcon,
  ListChecksIcon,
  MicrosoftOutlookLogoIcon,
  PackageIcon,
  RobotIcon,
  SignInIcon,
  SlackLogoIcon,
  UserCirclePlusIcon,
  UsersThreeIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react"

import { Logo } from "@/components/brand/logo"
import { IntentBadge, PriorityBadge } from "@/components/crux/badges"
import { EASE, FadeIn, Stagger, StaggerItem } from "@/components/motion"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { initialsOf } from "@/lib/crux/format"
import { CRUX_ACT_VERSION } from "@/lib/crux/version"
import { useStore } from "@/lib/store/store-context"
import { cn } from "@/lib/utils"

const AUDIENCES = [
  { Icon: UsersThreeIcon, title: "Humans", body: "see what needs them, ranked" },
  { Icon: BrowsersIcon, title: "Apps", body: "send work, not text to parse" },
  { Icon: RobotIcon, title: "AI agents", body: "file tasks with one tool call" },
]

const CHANNELS = [
  { Icon: GoogleLogoIcon, color: "text-red-500", label: "Gmail" },
  { Icon: MicrosoftOutlookLogoIcon, color: "text-sky-500", label: "Outlook" },
  { Icon: SlackLogoIcon, color: "text-fuchsia-500", label: "Slack" },
  { Icon: DiscordLogoIcon, color: "text-indigo-500", label: "Discord" },
  { Icon: WhatsappLogoIcon, color: "text-green-500", label: "WhatsApp" },
]

export default function JoinPage() {
  const { hydrated, currentAccount, accounts, joinAs, createAccount } = useStore()
  const router = useRouter()
  const [name, setName] = React.useState("")
  const [handle, setHandle] = React.useState("")

  React.useEffect(() => {
    if (hydrated && currentAccount) router.replace("/board?view=today")
  }, [hydrated, currentAccount, router])

  function enter(id: string) {
    joinAs(id)
    router.push("/board?view=today")
  }

  function onCreate(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    const h = handle.trim() || `${n.toLowerCase().replace(/\s+/g, ".")}@crux.app`
    createAccount(n, h)
    router.push("/board?view=today")
  }

  return (
    <main className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      {/* Pitch */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-muted/30 p-10 lg:flex xl:p-14">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-rose-500/20 blur-3xl"
          animate={{ y: [0, -24, 0], x: [0, 14, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -right-24 bottom-0 size-96 rounded-full bg-rose-400/20 blur-3xl"
          animate={{ y: [0, 20, 0], x: [0, -16, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />

        <FadeIn className="relative flex items-center gap-2 text-sm font-medium" y={-6}>
          <Logo className="size-7" /> crux-act
        </FadeIn>

        <Stagger className="relative max-w-lg space-y-7">
          <StaggerItem className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-balance xl:text-5xl">
              Stop reading your inbox.{" "}
              <span className="bg-gradient-to-r from-rose-500 to-rose-600 bg-clip-text text-transparent">Act</span>{" "}
              on it.
            </h1>
            <p className="text-lg text-pretty text-muted-foreground">
              <strong className="text-foreground">ACT — Actionable Communication Transport.</strong> Every
              message arrives self-describing: what it is, how urgent, and exactly what to do. You get a ranked
              list of what needs you — not prose to decode.
            </p>
          </StaggerItem>

          <StaggerItem>
            <div className="flex flex-col gap-3 rounded-xl border bg-background/60 p-4 backdrop-blur sm:flex-row sm:items-center sm:gap-4">
              <p className="flex-1 text-sm text-pretty text-muted-foreground italic">
                &ldquo;Can you review the launch plan before Friday? It&rsquo;s blocking the release.&rdquo;
              </p>
              <ArrowRightIcon
                className="size-4 shrink-0 rotate-90 self-center text-rose-500 sm:rotate-0"
                weight="bold"
              />
              <div className="flex flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap gap-1.5">
                  <IntentBadge type="request" />
                  <PriorityBadge priority="high" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <ListChecksIcon className="size-3.5" /> 1 step · due Friday
                </span>
              </div>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="grid grid-cols-3 gap-3">
              {AUDIENCES.map((a) => (
                <div key={a.title} className="rounded-xl border bg-background/50 p-3 backdrop-blur">
                  <a.Icon className="mb-2 size-5 text-rose-500" />
                  <div className="text-sm font-medium">{a.title}</div>
                  <div className="text-xs text-muted-foreground">{a.body}</div>
                </div>
              ))}
            </div>
          </StaggerItem>
          <StaggerItem className="space-y-3">
            <p className="text-sm text-pretty text-muted-foreground">
              <strong className="text-foreground">ACT is an open standard any channel can adopt.</strong>{" "}
              When Gmail, Outlook, Slack, Discord and the rest speak it, every message arrives properly
              structured — not prose to decode. Bridge what you already use, or build something new.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {CHANNELS.map((c) => (
                <c.Icon key={c.label} aria-label={c.label} className={cn("size-5", c.color)} weight="fill" />
              ))}
              <span className="text-xs text-muted-foreground">…all speaking one protocol</span>
            </div>
            <p className="text-sm text-muted-foreground">
              One protocol, three audiences, no second-class citizen.
            </p>
          </StaggerItem>
        </Stagger>

        <FadeIn className="relative flex items-center gap-4 text-sm text-muted-foreground" delay={0.3}>
          <Link href="https://www.npmjs.com/package/crux-act" target="_blank" className="inline-flex items-center gap-1.5 hover:text-foreground">
            <PackageIcon className="size-4" /> npm
          </Link>
          <Link href="https://github.com/fensken/crux-act" target="_blank" className="inline-flex items-center gap-1.5 hover:text-foreground">
            <GithubLogoIcon className="size-4" /> GitHub
          </Link>
          <span className="ml-auto font-mono text-xs">act/1.0 · v{CRUX_ACT_VERSION}</span>
        </FadeIn>
      </section>

      {/* Join */}
      <section className="flex items-center justify-center p-6 sm:p-10">
        <motion.div
          className="w-full max-w-sm space-y-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
        >
          <div className="space-y-2 lg:hidden">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Logo className="size-6" /> crux-act
            </div>
            <p className="text-sm text-muted-foreground">ACT — Actionable Communication Transport</p>
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">Join the demo</h2>
            <p className="text-sm text-muted-foreground">
              Pick someone to sign in as. Open a second tab as the other person to send and receive live.
            </p>
          </div>

          <div className="space-y-2.5">
            {accounts.map((a) => (
              <motion.button
                key={a.id}
                onClick={() => enter(a.id)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="group flex w-full items-center gap-3 rounded-xl border p-3 text-left hover:border-rose-500/40 hover:bg-accent hover:shadow-sm"
              >
                <Avatar className="size-10 rounded-xl">
                  <AvatarFallback className={cn("rounded-xl text-sm font-medium", a.color)}>
                    {initialsOf(a.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{a.name}</div>
                  <div className="truncate text-xs text-muted-foreground">{a.handle}</div>
                </div>
                <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-gradient-to-br group-hover:from-rose-500 group-hover:to-rose-600 group-hover:text-white">
                  <SignInIcon className="size-4" />
                </span>
              </motion.button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">or create one</span>
            <Separator className="flex-1" />
          </div>

          <form onSubmit={onCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" placeholder="Sam Rivera" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="handle">Handle</Label>
                <Input id="handle" placeholder="sam@crux.app" value={handle} onChange={(e) => setHandle(e.target.value)} />
              </div>
            </div>
            <Button
              type="submit"
              disabled={!name.trim()}
              className="w-full border-0 bg-gradient-to-br from-rose-500 to-rose-600 text-white hover:opacity-95"
            >
              <UserCirclePlusIcon className="size-4" /> Create &amp; enter
              <ArrowRightIcon className="size-4" />
            </Button>
          </form>

          <p className="px-1 text-center text-xs text-muted-foreground">
            No sign-up, no database — everything lives in your browser.
            <span className="mt-0.5 block font-mono">crux-act v{CRUX_ACT_VERSION}</span>
          </p>
        </motion.div>
      </section>
    </main>
  )
}
