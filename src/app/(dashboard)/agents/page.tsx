"use client"

import * as React from "react"
import { toast } from "sonner"
import {
  ArrowRightIcon,
  CaretRightIcon,
  ChatCircleDotsIcon,
  LightningIcon,
  PlayIcon,
  RobotIcon,
  TerminalWindowIcon,
  TrayIcon,
  WrenchIcon,
} from "@phosphor-icons/react"
import { ACT_DESCRIPTOR, ACT_TOOL, ENVELOPE_SCHEMA, sendEnvelope, type EnvelopeInput } from "crux-act"

import { ActJsonView } from "@/components/crux/act-json-view"
import { CodeBlock } from "@/components/crux/code-block"
import { PageIntro } from "@/components/crux/page-intro"
import { Section } from "@/components/crux/section"
import { FadeIn } from "@/components/motion"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

const ANTHROPIC_SNIPPET = `import { ACT_TOOL } from "crux-act"

await anthropic.messages.create({
  model: "claude-opus-4-8",
  max_tokens: 1024,
  tools: [ACT_TOOL],          // { name, description, input_schema }
  messages,
})`

const OPENAI_SNIPPET = `const openaiTool = {
  type: "function",
  function: {
    name: ACT_TOOL.name,
    description: ACT_TOOL.description,
    parameters: ACT_TOOL.input_schema,   // same JSON Schema
  },
}`

const FLOW = [
  {
    Icon: ChatCircleDotsIcon,
    title: "The agent has work for a human",
    body: "Mid-task, your model decides someone needs to review, approve, or act.",
  },
  {
    Icon: WrenchIcon,
    title: "It calls one tool",
    body: "send_act_message — intent, priority, and the exact steps, in a single call.",
  },
  {
    Icon: TrayIcon,
    title: "It lands ranked on a board",
    body: "No email to decode. The human sees what's needed and acts in one click.",
  },
]

type SchemaProp = { type?: string; enum?: readonly string[]; description?: string }

function SchemaTable({ schema }: { schema: unknown }) {
  const s = schema as { properties?: Record<string, SchemaProp>; required?: readonly string[] }
  const props = s.properties ?? {}
  const required = new Set(s.required ?? [])
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead className="w-32">Field</TableHead>
            <TableHead className="w-28">Type</TableHead>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Object.entries(props).map(([name, def]) => (
            <TableRow key={name}>
              <TableCell className="align-top font-mono text-xs">
                {name}
                {required.has(name) ? <span className="ml-0.5 text-rose-500">*</span> : null}
              </TableCell>
              <TableCell className="align-top text-xs text-muted-foreground">
                {def.type}
                {def.enum ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {def.enum.map((e) => (
                      <code key={e} className="rounded bg-muted px-1 py-0.5 text-[10px]">
                        {e}
                      </code>
                    ))}
                  </div>
                ) : null}
              </TableCell>
              <TableCell className="align-top text-xs text-muted-foreground">{def.description ?? "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default function AgentsPage() {
  const [origin] = React.useState(() =>
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000",
  )
  const [schema, setSchema] = React.useState<unknown>(null)
  const [busy, setBusy] = React.useState(false)
  const [payload, setPayload] = React.useState(() => JSON.stringify(ACT_DESCRIPTOR.example, null, 2))

  const curl = `curl -X POST ${origin}/api/v1/ingest \\
  -H 'content-type: application/json' \\
  -d '${JSON.stringify({
    body: "I drafted the data-retention policy; it needs your approval before we publish.",
    intent: "decision",
    priority: "high",
    action: { required: true, steps: ["Read the draft", "Approve or request changes"] },
  })}'`

  async function fetchSchema() {
    const res = await fetch("/api/v1/schema")
    setSchema(await res.json())
  }

  async function runAgent() {
    let envelope: EnvelopeInput
    try {
      envelope = JSON.parse(payload) as EnvelopeInput
    } catch {
      toast.error("Payload isn't valid JSON")
      return
    }
    setBusy(true)
    const res = await sendEnvelope(envelope, { baseUrl: "" })
    setBusy(false)
    if (res.ok) {
      toast.success("Agent posted an ACT message", {
        description: `workId ${res.workId} — open the board and it auto-drains.`,
      })
    } else {
      toast.error("Ingest failed", { description: res.error })
    }
  }

  return (
    <>
      <PageHeader title="AI agents" description="One tool, structured work — no prose to format" />
      <FadeIn className="mx-auto w-full max-w-4xl space-y-12 p-4 pb-28 sm:p-6">
        <PageIntro
          icon={RobotIcon}
          eyebrow="AI agents"
          title="Agents are first-class citizens here."
          lede={
            <>
              An agent shouldn&rsquo;t write you an email you then have to decode. On ACT it registers exactly
              one tool — <code className="font-mono text-xs">send_act_message</code> — and every task it hands
              off arrives ranked and structured on a human&rsquo;s board. Works with Anthropic and OpenAI
              models, same schema, unchanged.
            </>
          }
        >
          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            {FLOW.map((f, i) => (
              <div key={f.title} className="relative rounded-xl border bg-background/60 p-3.5 backdrop-blur">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-md bg-rose-500/10 text-rose-500">
                    <f.Icon className="size-3.5" weight="fill" />
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">{i + 1}</span>
                </div>
                <div className="text-sm font-medium">{f.title}</div>
                <p className="mt-1 text-xs text-pretty text-muted-foreground">{f.body}</p>
                {i < FLOW.length - 1 ? (
                  <span className="absolute top-1/2 -right-2.5 hidden -translate-y-1/2 text-muted-foreground/50 sm:block">
                    <ArrowRightIcon className="size-3.5" weight="bold" />
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </PageIntro>

        <Section
          id="tool"
          title="The one tool"
          description="This is the entire integration surface for an agent: one tool definition, shipped by the package, ready to register with Anthropic or OpenAI as-is."
        >
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle className="font-mono text-base">{ACT_TOOL.name}</CardTitle>
                  <Badge variant="secondary">Anthropic · OpenAI</Badge>
                </div>
                <CardDescription>{ACT_TOOL.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    What the model fills in — <span className="font-mono normal-case">input_schema</span>{" "}
                    (doubles as OpenAI <span className="font-mono normal-case">parameters</span>)
                  </div>
                  <SchemaTable schema={ACT_TOOL.input_schema} />
                </div>
                <Collapsible>
                  <CollapsibleTrigger
                    render={
                      <Button variant="outline" size="sm" className="group/c gap-1.5">
                        <CaretRightIcon className="size-3.5 transition-transform group-aria-expanded/c:rotate-90" />
                        Raw ACT_TOOL JSON
                      </Button>
                    }
                  />
                  <CollapsibleContent className="pt-3">
                    <ActJsonView value={ACT_TOOL} label="ACT_TOOL" />
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <div className="text-sm font-medium">Register · Anthropic</div>
                <CodeBlock code={ANTHROPIC_SNIPPET} label="anthropic.ts" />
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium">Register · OpenAI</div>
                <CodeBlock code={OPENAI_SNIPPET} label="openai.ts" />
              </div>
            </div>
          </div>
        </Section>

        <Section
          id="discovery"
          title="Self-describe"
          description="An agent that's never seen ACT can learn the whole protocol at runtime — version, vocabulary, message schema, the tool, and a worked example — from a single endpoint."
        >
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TerminalWindowIcon className="size-4 text-rose-500" /> Runtime discovery
                </CardTitle>
                <CardDescription>
                  <code className="font-mono">GET /api/v1/schema</code> returns the live descriptor. Fetch it
                  here — the result below is the real response, not a mock.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button size="sm" onClick={fetchSchema}>
                  <TerminalWindowIcon /> Fetch /api/v1/schema
                </Button>
                <ActJsonView value={schema ?? ACT_DESCRIPTOR} label="ACT_DESCRIPTOR" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Envelope fields</CardTitle>
                <CardDescription>
                  Everything a producer can send, from <code className="font-mono">ENVELOPE_SCHEMA</code> —
                  only <code className="font-mono">body</code> is required; declare the rest for full fidelity.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SchemaTable schema={ENVELOPE_SCHEMA} />
              </CardContent>
            </Card>
          </div>
        </Section>

        <Section
          id="send"
          title="Send a task"
          description="The payoff: POST a structured message and watch it land on the board, ranked — no inbox, no parsing, no lost asks."
        >
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <LightningIcon className="size-4 text-rose-500" weight="fill" /> Run a simulated agent
                </CardTitle>
                <CardDescription>
                  Edit the <code className="font-mono">send_act_message</code> payload, then POST it via the{" "}
                  <code className="font-mono">sendEnvelope</code> SDK. Open the board — it auto-drains within
                  seconds.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  rows={10}
                  value={payload}
                  onChange={(e) => setPayload(e.target.value)}
                  className="font-mono text-xs"
                  spellCheck={false}
                />
                <div className="flex items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setPayload(JSON.stringify(ACT_DESCRIPTOR.example, null, 2))}
                  >
                    Reset to example
                  </Button>
                  <Button onClick={runAgent} disabled={busy}>
                    <RobotIcon /> {busy ? "Sending…" : "Send to /api/v1/ingest"}
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <PlayIcon className="size-4" /> …or curl it yourself
                </CardTitle>
                <CardDescription>Any app or agent can POST an envelope — same protocol, three audiences.</CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock code={curl} label="terminal" maxHeight="max-h-[260px]" />
              </CardContent>
            </Card>
          </div>
        </Section>
      </FadeIn>
    </>
  )
}
