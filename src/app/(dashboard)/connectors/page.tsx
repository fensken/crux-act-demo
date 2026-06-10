"use client"

import * as React from "react"
import { toast } from "sonner"
import {
  ArrowsLeftRightIcon,
  CheckIcon,
  PaperPlaneTiltIcon,
  PlugsConnectedIcon,
  SparkleIcon,
  XIcon,
} from "@phosphor-icons/react"
import {
  allConnectors,
  capabilityFor,
  dispatch,
  getConnector,
  type ConnectorKind,
  type OutboundKind,
} from "crux-act"

import { ConnectorBadge } from "@/components/crux/badges"
import { CodeBlock } from "@/components/crux/code-block"
import { PageIntro } from "@/components/crux/page-intro"
import { Section } from "@/components/crux/section"
import { SelectField } from "@/components/crux/select-field"
import { FadeIn } from "@/components/motion"
import { PageHeader } from "@/components/page-header"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ADOPTER_RECIPES } from "@/lib/crux/adopters"
import { connectorPresentation } from "@/lib/crux/presentation"
import { simulatedTransport } from "@/lib/crux/transport"
import { useStore } from "@/lib/store/store-context"
import { cn } from "@/lib/utils"

const KINDS: OutboundKind[] = ["reply", "complete", "snooze", "nudge"]

// One-click scenarios for the dispatch tester — one that succeeds, one the
// capability gate blocks, so the point lands without reading the matrix.
const SCENARIOS: { label: string; connector: string; kind: OutboundKind; blocked?: boolean }[] = [
  { label: "Reply on Slack", connector: "slack", kind: "reply" },
  { label: "Complete via Gmail", connector: "gmail", kind: "complete" },
  { label: "Nudge a Webhook", connector: "webhook", kind: "nudge", blocked: true },
  { label: "Reply to a Webhook", connector: "webhook", kind: "reply", blocked: true },
]

export default function ConnectorsPage() {
  const { registerConnectorClient } = useStore()
  const connectors = allConnectors()

  // dispatch tester
  const [connectorId, setConnectorId] = React.useState("slack")
  const [kind, setKind] = React.useState<OutboundKind>("reply")
  const [viaHttp, setViaHttp] = React.useState(false)
  const [last, setLast] = React.useState<{ ok: boolean; message: string } | null>(null)

  async function runDispatch(connector = connectorId, k = kind) {
    const action = {
      kind: k,
      workId: "demo-work",
      connector,
      to: getConnector(connector)?.label ?? connector,
      body: "This is a simulated outbound action.",
      replyLabel: "Answer",
    }
    let res: { ok: boolean; message: string }
    if (viaHttp) {
      // Same gate, exercised over the documented HTTP endpoint (PROTOCOL.md §6).
      try {
        const r = await fetch("/api/v1/dispatch", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(action),
        })
        res = await r.json()
      } catch {
        res = { ok: false, message: "request failed" }
      }
    } else {
      res = await dispatch(action, simulatedTransport)
    }
    setLast(res)
    if (res.ok) toast.success("Delivered", { description: res.message })
    else toast.warning("Gated by capabilities", { description: res.message })
  }

  function runScenario(s: (typeof SCENARIOS)[number]) {
    setConnectorId(s.connector)
    setKind(s.kind)
    void runDispatch(s.connector, s.kind)
  }

  // register form
  const [form, setForm] = React.useState({
    id: "",
    label: "",
    kind: "custom" as ConnectorKind,
    deliversAs: "",
    reply: true,
    complete: true,
    snooze: true,
    nudge: false,
  })

  function register() {
    const id = form.id.trim().toLowerCase().replace(/\s+/g, "-")
    if (!id || !form.label.trim()) return toast.error("Give the connector an id and label")
    registerConnectorClient({
      id,
      label: form.label.trim(),
      kind: form.kind,
      deliversAs: form.deliversAs.trim() || `${form.label.trim()} message`,
      capabilities: {
        reply: form.reply,
        complete: form.complete,
        snooze: form.snooze,
        nudge: form.nudge,
      },
    })
    toast.success(`Registered "${form.label.trim()}"`, { description: "Added to the live catalog below." })
    setForm((f) => ({ ...f, id: "", label: "", deliversAs: "" }))
  }

  return (
    <>
      <PageHeader title="Channels" description="How Gmail, Slack & co. plug in — and what they can do" />
      <FadeIn className="mx-auto w-full max-w-4xl space-y-12 p-4 pb-28 sm:p-6">
        <PageIntro
          icon={PlugsConnectedIcon}
          eyebrow="Channels"
          title="Bring the channels you already use."
          lede={
            <>
              ACT doesn&rsquo;t replace Gmail or Slack — it sits underneath them. Bridge an existing channel
              with a few lines of glue and its messages start arriving structured; or build something
              ACT-native and skip the guessing entirely. Below: the two ways in, what each channel can do, and
              the gate that keeps those promises honest.
            </>
          }
        />

        {/* Adopter recipes */}
        <Section
          id="recipes"
          title="How a channel joins"
          description="Two ways in — and neither asks Gmail or Slack to change a thing."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col rounded-xl border p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <ArrowsLeftRightIcon className="size-4 text-muted-foreground" /> Bridge an existing channel
              </div>
              <p className="flex-1 text-sm text-pretty text-muted-foreground">
                Gmail, Slack, Outlook, WhatsApp, Discord… their messages are plain prose, so ACT reads each
                one and infers what it is and how urgent. A bridge is a few lines of glue code.
              </p>
              <span className="mt-3 w-fit rounded-full border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                structure is inferred
              </span>
            </div>
            <div className="flex flex-col rounded-xl border border-rose-500/25 bg-rose-500/[0.03] p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <SparkleIcon className="size-4 text-rose-500" weight="fill" /> Build ACT-native
              </div>
              <p className="flex-1 text-sm text-pretty text-muted-foreground">
                New apps, APIs, and agents declare intent, priority, and the action outright. Nothing is
                guessed — this is the first-class path and the real unlock of an independent protocol.
              </p>
              <span className="mt-3 w-fit rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-400">
                structure is declared
              </span>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ready-to-copy recipes</CardTitle>
              <CardDescription>
                The package ships the contract — <code className="font-mono">InboundEnvelope</code> in, an{" "}
                <code className="font-mono">OutboundTransport</code> out — and you bring the channel call.
                Open one to see both directions for a real channel.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion>
                {ADOPTER_RECIPES.map((r) => {
                  const cp = connectorPresentation(r.id)
                  const label = getConnector(r.id)?.label ?? r.id
                  return (
                    <AccordionItem key={r.id} value={r.id}>
                      <AccordionTrigger>
                        <span className="flex items-center gap-2 text-sm">
                          <cp.Icon className={cn("size-4", cp.color)} weight="fill" />
                          <span className="font-medium">{label}</span>
                          <span className="rounded-full border px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                            {r.mode}
                          </span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">{r.summary}</p>
                        <Snippet title="Inbound — build an envelope" code={r.inbound} />
                        <Snippet title="Outbound — an OutboundTransport" code={r.outbound} />
                        <div className="rounded-md border-l-2 border-rose-500 bg-rose-500/5 px-3 py-2 text-sm">
                          <span className="font-medium">What improves:</span> {r.improves}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )
                })}
              </Accordion>
            </CardContent>
          </Card>
        </Section>

        {/* Capability matrix */}
        <Section
          id="capabilities"
          title="What each channel can do"
          description="Every channel declares what it can deliver back. A webhook is one-way — it physically can't carry a reply — so ACT never shows you a reply button that would silently fail."
        >
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Channel</TableHead>
                    <TableHead>Kind</TableHead>
                    {KINDS.map((k) => (
                      <TableHead key={k} className="text-center capitalize">
                        {k}
                      </TableHead>
                    ))}
                    <TableHead>Delivers as</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {connectors.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <ConnectorBadge source={c.id} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground capitalize">{c.kind}</TableCell>
                      {KINDS.map((k) => (
                        <TableCell key={k} className="text-center">
                          <Cap on={capabilityFor(c, k)} />
                        </TableCell>
                      ))}
                      <TableCell className="text-xs text-muted-foreground">{c.deliversAs}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <p className="mt-3 text-xs text-muted-foreground">
                This table is the live catalog — register a channel below and it appears here instantly.
                Builders: <code className="font-mono">allConnectors()</code> lists it,{" "}
                <code className="font-mono">capabilityFor(connector, kind)</code> is the gate.
              </p>
            </CardContent>
          </Card>
        </Section>

        {/* Dispatch tester */}
        <Section
          id="dispatch"
          title="Send something back"
          description="Replies, completes, snoozes, and nudges travel back out through the channel they came from — but only if that channel can actually deliver them. Try to break it."
        >
          <Card>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {SCENARIOS.map((s) => (
                  <Button key={s.label} size="sm" variant="outline" onClick={() => runScenario(s)}>
                    {s.blocked ? (
                      <XIcon className="size-3.5 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <CheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {s.label}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1.5">
                  <Label>Channel</Label>
                  <SelectField
                    className="w-48"
                    value={connectorId}
                    onChange={setConnectorId}
                    options={connectors.map((c) => ({ value: c.id, label: c.label }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Action</Label>
                  <SelectField
                    className="w-32 capitalize"
                    value={kind}
                    onChange={(v) => setKind(v as OutboundKind)}
                    options={KINDS.map((k) => ({ value: k, label: k }))}
                  />
                </div>
                <Label className="flex h-9 cursor-pointer items-center gap-2 text-sm">
                  <Switch checked={viaHttp} onCheckedChange={setViaHttp} /> over HTTP
                </Label>
                <Button onClick={() => runDispatch()}>
                  <PaperPlaneTiltIcon /> Dispatch
                </Button>
              </div>
              {last ? (
                <div
                  className={cn(
                    "rounded-lg border p-3 text-sm",
                    last.ok ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/30 bg-amber-500/5",
                  )}
                >
                  <span className="font-medium">{last.ok ? "Delivered" : "Blocked by the gate"}</span> —{" "}
                  {last.message}
                </div>
              ) : null}
              <p className="text-xs text-muted-foreground">
                Builders: <code className="font-mono">dispatch(action, transport)</code> checks{" "}
                <code className="font-mono">capabilityFor()</code> first, then hands off to your{" "}
                <code className="font-mono">OutboundTransport</code> (here, a simulator). Flip{" "}
                <em>over HTTP</em> to run the same gate through{" "}
                <code className="font-mono">POST /api/v1/dispatch</code> (PROTOCOL.md §6).
              </p>
            </CardContent>
          </Card>
        </Section>

        {/* Register custom connector */}
        <Section
          id="register"
          title="Add your own channel"
          description="The connector space is open — anyone can plug a new channel in at runtime, no fork required. Yours shows up in the matrix above the moment you register it, and the dispatch gate honors its capabilities immediately."
        >
          <Card>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="c-id">Id</Label>
                  <Input id="c-id" placeholder="telegram" value={form.id} onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-label">Label</Label>
                  <Input id="c-label" placeholder="Telegram" value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-kind">Kind</Label>
                  <SelectField
                    id="c-kind"
                    value={form.kind}
                    onChange={(v) => setForm((f) => ({ ...f, kind: v as ConnectorKind }))}
                    options={[
                      { value: "email", label: "email" },
                      { value: "chat", label: "chat" },
                      { value: "custom", label: "custom" },
                    ]}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-delivers">Delivers as</Label>
                  <Input id="c-delivers" placeholder="Telegram message" value={form.deliversAs} onChange={(e) => setForm((f) => ({ ...f, deliversAs: e.target.value }))} />
                </div>
              </div>
              <div className="flex flex-wrap gap-4">
                {(["reply", "complete", "snooze", "nudge"] as const).map((k) => (
                  <Label key={k} className="flex cursor-pointer items-center gap-2 text-sm capitalize">
                    <Switch checked={form[k]} onCheckedChange={(v) => setForm((f) => ({ ...f, [k]: v }))} />
                    {k}
                  </Label>
                ))}
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  Builders: <code className="font-mono">registerConnector(meta)</code> — same registry the
                  shipped catalog lives in.
                </p>
                <Button onClick={register}>Register connector</Button>
              </div>
            </CardContent>
          </Card>
        </Section>
      </FadeIn>
    </>
  )
}

function Snippet({ title, code }: { title: string; code: string }) {
  return <CodeBlock code={code} label={title} maxHeight="max-h-[340px]" />
}

function Cap({ on }: { on: boolean }) {
  return on ? (
    <CheckIcon className="mx-auto size-4 text-emerald-600 dark:text-emerald-400" weight="bold" />
  ) : (
    <XIcon className="mx-auto size-4 text-muted-foreground/40" />
  )
}
