"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  CheckCircleIcon,
  EnvelopeSimpleIcon,
  EyeIcon,
  FlaskIcon,
  ShieldCheckIcon,
  SparkleIcon,
  WarningIcon,
} from "@phosphor-icons/react"
import {
  embedAct,
  encodeActBlock,
  extractActBlock,
  extractLinks,
  heuristicClassifier,
  ingestEnvelope,
  INTENTS,
  KNOWN_CONNECTORS,
  parseEnvelope,
  PRIORITIES,
  PRIORITY_LABEL,
  stripActBlock,
  TYPE_LABEL,
  type Classification,
  type Classifier,
  type Priority,
  type WorkType,
} from "crux-act"

import { ActJsonView } from "@/components/crux/act-json-view"
import { IntentBadge, PriorityBadge } from "@/components/crux/badges"
import { ForBuilders } from "@/components/crux/for-builders"
import { PageIntro } from "@/components/crux/page-intro"
import { Section } from "@/components/crux/section"
import { SelectField } from "@/components/crux/select-field"
import { FadeIn } from "@/components/motion"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const DET = { id: () => "preview", now: () => "2026-06-09T12:00:00Z" }

// A pretend "LLM" classifier — same Classifier seam ingestEnvelope accepts via
// opts.classify. Slightly richer rules than the shipped heuristic, to show that
// swapping the inference engine is a one-line change with zero consumer impact.
const mockLlmClassifier: Classifier = ({ text }) => {
  let type: WorkType = "update"
  if (/\b(approve|approval|decision|decide|sign[- ]?off|go or no|which option)\b/.test(text)) type = "decision"
  else if (text.includes("?") || /\b(can you|could you|please|need|would you)\b/.test(text)) type = "request"
  else if (/\b(review|fix|prepare|draft|finish|complete|update the|triage)\b/.test(text)) type = "task"
  let priority: Priority = "medium"
  if (/\b(urgent|asap|today|eod|blocker|blocking|immediately|right away)\b/.test(text) || /\bby (tomorrow|friday|monday|eod|noon)\b/.test(text)) priority = "high"
  else if (/\b(fyi|no rush|whenever|no action|newsletter|digest)\b/.test(text)) priority = "low"
  return { type, priority }
}

export default function PlaygroundPage() {
  return (
    <>
      <PageHeader title="Try it" description="Watch a plain message become structured work" />
      <FadeIn className="mx-auto w-full max-w-4xl space-y-12 p-4 pb-28 sm:p-6">
        <PageIntro
          icon={FlaskIcon}
          eyebrow="Playground"
          title="Watch a plain message become work."
          lede={
            <>
              Three live demos, nothing to set up. Type a message and watch ACT figure out what it is and how
              urgent. Hide structure inside an ordinary email. Then throw bad input at the front door and see
              it bounce. Everything here runs the real <code className="font-mono text-xs">crux-act</code>{" "}
              functions in your browser.
            </>
          }
        />

        <Section
          id="classify"
          title="Sort a message"
          description="Paste anything — ACT reads it and works out what it is and how urgent. That's how ordinary channels like Slack and Gmail get structure for free."
        >
          <ClassifySection />
        </Section>
        <Section
          id="embed"
          title="Hide ACT inside a normal message"
          description="A sender can tuck structure invisibly into an ordinary message. A normal inbox shows just the text; an ACT-aware app reads the structure exactly as declared — no guessing, no platform changes."
        >
          <EmbedSection />
        </Section>
        <Section
          id="validate"
          title="Guard the door"
          description="Every incoming message is checked before anything trusts it. Broken, unsafe, or oversized input is turned away with a clear reason."
        >
          <ValidateSection />
        </Section>
      </FadeIn>
    </>
  )
}

// ── Classify & ingest ─────────────────────────────────────────────────────────
function ClassifySection() {
  const [subject, setSubject] = React.useState("")
  const [body, setBody] = React.useState(
    "Can you review my PR before standup? It's blocking the release. https://github.com/acme/app/pull/812",
  )
  const [declared, setDeclared] = React.useState<"" | WorkType>("")
  const [engine, setEngine] = React.useState<"heuristic" | "mockLlm">("heuristic")

  const text = `${subject} ${body}`.toLowerCase()
  const h = heuristicClassifier({ subject, body, text })
  const m = mockLlmClassifier({ subject, body, text })
  const classify = engine === "heuristic" ? heuristicClassifier : mockLlmClassifier

  const env = {
    connector: "slack",
    externalId: "pg-classify",
    sender: { name: "Demo", handle: "@demo" },
    body,
    subject: subject || undefined,
    receivedAt: "2026-06-09T12:00:00Z",
    intent: declared || undefined,
  }
  const work = ingestEnvelope(env, { ...DET, classify })
  const foundLinks = extractLinks(body)

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Type a message</CardTitle>
          <CardDescription>
            Edit the text and watch every reader below update live. Try adding &ldquo;urgent&rdquo;, a
            question, or &ldquo;by Friday&rdquo;.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pg-subject">Subject (optional)</Label>
            <Input id="pg-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pg-body">Message text</Label>
            <Textarea id="pg-body" rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <ClassifierCard
              title="heuristicClassifier"
              subtitle="built-in rules, ships with the package"
              type={h.type}
              priority={h.priority}
              active={engine === "heuristic"}
              onClick={() => setEngine("heuristic")}
            />
            <ClassifierCard
              title="mockLlmClassifier"
              subtitle="a swapped-in custom reader"
              type={m.type}
              priority={m.priority}
              active={engine === "mockLlm"}
              onClick={() => setEngine("mockLlm")}
            />
            <AiClassifierCard subject={subject} body={body} />
          </div>
          <p className="text-xs text-muted-foreground">
            Three readers, same message. The first two run in your browser; <strong>aiClassifier</strong> is a
            real model running server-side. Swapping engines is a one-line change (
            <code className="font-mono">opts.classify</code>) — nothing downstream notices.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">What lands on the board</CardTitle>
          <CardDescription>
            The message, fully read. Inference only fills the gaps — anything the sender declares explicitly
            always wins: <strong>declared &gt; embedded &gt; inferred</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Label htmlFor="pg-declared" className="shrink-0">
              Declare the intent yourself
            </Label>
            <SelectField
              id="pg-declared"
              className="w-48"
              value={declared || "none"}
              onChange={(v) => setDeclared(v === "none" ? "" : (v as WorkType))}
              options={[
                { value: "none", label: "— don't declare (infer) —" },
                ...INTENTS.map((i) => ({ value: i, label: TYPE_LABEL[i] })),
              ]}
            />
            <span className="text-xs text-muted-foreground">
              intent came from <strong>{declared ? "the sender's declaration" : "inference"}</strong>
            </span>
          </div>

          <div className="rounded-xl border bg-muted/20 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <IntentBadge type={work.type} />
              <PriorityBadge priority={work.priority} />
              <ArrowRightIcon className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">{work.title}</span>
            </div>
            {foundLinks.length > 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Links found in the text: {foundLinks.map((l) => l.label).join(", ")}
              </p>
            ) : null}
          </div>

          <ForBuilders summary="For builders — the resulting WorkObject">
            <p className="text-xs leading-relaxed text-muted-foreground">
              <code className="font-mono">ingestEnvelope(env, {"{ classify }"})</code> normalized the raw text
              into this Work Object; <code className="font-mono">extractLinks()</code> pulled the URLs.
            </p>
            <ActJsonView value={work} maxHeight="max-h-[320px]" label="WorkObject" />
          </ForBuilders>
        </CardContent>
      </Card>
    </div>
  )
}

function ClassifierCard({
  title,
  subtitle,
  type,
  priority,
  active,
  onClick,
}: {
  title: string
  subtitle: string
  type: WorkType
  priority: Priority
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col gap-2 rounded-lg border p-3 text-left transition-colors hover:bg-accent/50",
        active && "border-primary ring-1 ring-primary",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs">{title}</span>
        {active ? <CheckCircleIcon className="size-4 text-primary" weight="fill" /> : null}
      </div>
      <span className="text-xs text-muted-foreground">{subtitle}</span>
      <div className="flex flex-wrap gap-1.5">
        <IntentBadge type={type} />
        <PriorityBadge priority={priority} />
      </div>
    </button>
  )
}

// A real LLM behind the same Classifier seam. Posts to /api/v1/classify, which
// calls the Vercel AI Gateway and feeds the result to ingestEnvelope via
// opts.classify. Degrades gracefully when no AI_GATEWAY_API_KEY is configured.
type RunState =
  | { phase: "idle" }
  | { phase: "busy" }
  | { phase: "error"; message: string }
  | { phase: "done"; classification: Classification }

function AiClassifierCard({ subject, body }: { subject: string; body: string }) {
  const [info, setInfo] = React.useState<{ available: boolean; model: string } | null>(null)
  const [run, setRun] = React.useState<RunState>({ phase: "idle" })
  const available = info?.available ?? false

  // Learn up-front whether the live classifier is configured + which model.
  React.useEffect(() => {
    let active = true
    fetch("/api/v1/classify")
      .then((r) => r.json())
      .then((j) => active && setInfo({ available: !!j.available, model: String(j.model ?? "") }))
      .catch(() => active && setInfo({ available: false, model: "" }))
    return () => {
      active = false
    }
  }, [])

  async function classify() {
    setRun({ phase: "busy" })
    try {
      const res = await fetch("/api/v1/classify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ subject: subject || undefined, body }),
      })
      const json = (await res.json()) as {
        available?: boolean
        ok?: boolean
        error?: string
        classification?: Classification
      }
      if (json.available === false) {
        setInfo((p) => (p ? { ...p, available: false } : { available: false, model: "" }))
        setRun({ phase: "idle" })
      } else if (!json.ok || !json.classification) {
        setRun({ phase: "error", message: json.error ?? "failed" })
      } else {
        setRun({ phase: "done", classification: json.classification })
      }
    } catch {
      setRun({ phase: "error", message: "request failed" })
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-rose-500/30 bg-rose-500/[0.03] p-3 text-left">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs">aiClassifier</span>
        <SparkleIcon className="size-4 text-rose-500" weight="fill" />
      </div>
      <span className="text-xs text-muted-foreground">a real LLM, server-side</span>
      {run.phase === "done" ? (
        <div className="flex flex-wrap gap-1.5">
          <IntentBadge type={run.classification.type} />
          <PriorityBadge priority={run.classification.priority} />
        </div>
      ) : !available ? (
        <span className="text-xs text-muted-foreground">
          Set <code className="font-mono">AI_GATEWAY_API_KEY</code> to enable.
        </span>
      ) : run.phase === "error" ? (
        <span className="text-xs break-words text-destructive">{run.message}</span>
      ) : null}
      <div className="mt-auto space-y-1.5">
        <Button
          size="sm"
          variant="outline"
          className="w-fit"
          disabled={run.phase === "busy" || !available || !body.trim()}
          onClick={classify}
        >
          {run.phase === "busy" ? "Classifying…" : run.phase === "done" ? "Re-run AI" : "Run AI"}
        </Button>
        {info?.model ? (
          <div className="truncate font-mono text-[10px] text-muted-foreground" title={info.model}>
            model · {info.model}
          </div>
        ) : null}
      </div>
    </div>
  )
}

// ── Embed ─────────────────────────────────────────────────────────────────────
function EmbedSection() {
  const [body, setBody] = React.useState("Maya shared the Q3 launch plan and needs your approval before Monday.")
  const [intent, setIntent] = React.useState<WorkType>("decision")
  const [priority, setPriority] = React.useState<Priority>("high")
  const [stepsRaw, setStepsRaw] = React.useState("Open the plan\nReview timeline + budget\nApprove or request changes")

  const steps = stepsRaw.split("\n").map((s) => s.trim()).filter(Boolean)
  const block = { intent, priority, action: { required: true, steps: steps.length ? steps : undefined } }
  const embedded = embedAct(body, block)
  const wireBlock = encodeActBlock(block)
  const extracted = extractActBlock(embedded)
  const clean = stripActBlock(embedded)
  const work = ingestEnvelope(
    {
      connector: "gmail",
      externalId: "pg-embed",
      sender: { name: "Maya", handle: "maya@acme.com" },
      body: embedded,
      receivedAt: "2026-06-09T12:00:00Z",
    },
    DET,
  )
  const workSteps = work.raw?.action?.steps ?? []

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">1 · What the sender writes</CardTitle>
          <CardDescription>
            An ordinary message — plus the structure they want to declare. ACT folds the structure into the
            body as an invisible comment, so it travels through Gmail, Slack, or anything else untouched.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="em-body">Message text</Label>
            <Textarea id="em-body" rows={2} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Intent</Label>
              <SelectField
                value={intent}
                onChange={(v) => setIntent(v as WorkType)}
                options={INTENTS.map((i) => ({ value: i, label: TYPE_LABEL[i] }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <SelectField
                value={priority}
                onChange={(v) => setPriority(v as Priority)}
                options={PRIORITIES.map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="em-steps">Action steps (one per line)</Label>
            <Textarea id="em-steps" rows={3} value={stepsRaw} onChange={(e) => setStepsRaw(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <EyeIcon className="size-4 text-muted-foreground" /> 2 · What a normal inbox shows
          </div>
          <div className="flex-1 rounded-lg border bg-muted/30 p-3 text-sm whitespace-pre-wrap">{clean}</div>
          <p className="mt-3 text-xs text-muted-foreground">
            Just the text. The ACT block rides along invisibly — recipients without an ACT app notice nothing.
          </p>
        </div>
        <div className="flex flex-col rounded-xl border border-rose-500/25 bg-rose-500/[0.03] p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <EnvelopeSimpleIcon className="size-4 text-rose-500" /> 3 · What an ACT app reads
          </div>
          <div className="flex-1 space-y-3 rounded-lg border bg-background p-3">
            <div className="flex flex-wrap items-center gap-2">
              <IntentBadge type={work.type} />
              <PriorityBadge priority={work.priority} />
              {work.raw?.embeddedAct ? (
                <span className="rounded-full border border-teal-500/30 bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-medium text-teal-600 dark:text-teal-400">
                  embedded ACT
                </span>
              ) : null}
            </div>
            <div className="text-sm font-medium">{work.title}</div>
            {workSteps.length > 0 ? (
              <div className="space-y-1">
                {workSteps.map((s) => (
                  <div key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="flex size-3.5 items-center justify-center rounded-[4px] border border-rose-500/50" />
                    {s}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Treated as declared — exactly the fields the sender chose, no inference involved.
          </p>
        </div>
      </div>

      <ForBuilders summary="For builders — the wire format">
        <p className="text-xs leading-relaxed text-muted-foreground">
          <code className="font-mono">embedAct(body, block)</code> appends the block{" "}
          <code className="font-mono">encodeActBlock()</code> produces; <code className="font-mono">extractActBlock()</code>{" "}
          reads it back and <code className="font-mono">stripActBlock()</code> removes it for display. In{" "}
          <code className="font-mono">ingestEnvelope()</code> precedence is explicit fields &gt; embedded block
          &gt; inference; a malformed block safely falls back to inference.
        </p>
        <ActJsonView value={wireBlock} label="encodeActBlock() → the block itself" maxHeight="max-h-[160px]" />
        <ActJsonView value={embedded} label="embedAct() → full wire body" maxHeight="max-h-[200px]" />
        <ActJsonView value={extracted} label="extractActBlock() → declared fields" maxHeight="max-h-[200px]" />
      </ForBuilders>
    </div>
  )
}

// ── Validate (parseEnvelope) ──────────────────────────────────────────────────
const GOOD_SAMPLE = JSON.stringify(
  {
    connector: "webhook",
    sender: { name: "Acme CI", handle: "ci@acme.dev" },
    subject: "Approve the release",
    body: "Build 2291 is green. Approve to ship.",
    intent: "decision",
    priority: "high",
    action: { required: true, steps: ["Review changelog", "Approve or hold"] },
  },
  null,
  2,
)

const BAD_SAMPLES: { label: string; hint: string; json: string }[] = [
  {
    label: "Made-up category",
    hint: "intent must be one of the four",
    json: JSON.stringify({ body: "Do the thing", intent: "approve" }, null, 2),
  },
  {
    label: "Unsafe link",
    hint: "only http(s) URLs survive",
    json: JSON.stringify({ body: "Click here", links: [{ url: "javascript:alert(1)" }] }, null, 2),
  },
  {
    label: "Missing body",
    hint: "a message needs content",
    json: JSON.stringify({ subject: "No body here" }, null, 2),
  },
  {
    label: "Oversized body",
    hint: "bodies are capped at 50,000 characters",
    json: JSON.stringify({ connector: "webhook", body: "x".repeat(50_001) }),
  },
  {
    label: "Unknown channel",
    hint: "rejected only when the allowlist is on",
    json: JSON.stringify(
      { connector: "telegram", body: "Ping me back when you can.", intent: "request" },
      null,
      2,
    ),
  },
]

function ValidateSection() {
  const [raw, setRaw] = React.useState(GOOD_SAMPLE)
  const [allowlist, setAllowlist] = React.useState(false)
  const [result, setResult] = React.useState<{ ok: boolean; data: unknown } | null>(null)

  function run(input: string, enforce: boolean) {
    let parsed: unknown
    try {
      parsed = JSON.parse(input)
    } catch {
      setResult({ ok: false, data: "Invalid JSON" })
      return
    }
    // The connector set is open by default; pass knownConnectors to close it.
    const res = parseEnvelope(parsed, enforce ? { knownConnectors: [...KNOWN_CONNECTORS] } : undefined)
    setResult(res.ok ? { ok: true, data: res.env } : { ok: false, data: res.error })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheckIcon className="size-4 text-rose-500" weight="fill" /> The bouncer at the door
        </CardTitle>
        <CardDescription>
          Anyone on the internet can POST a message at an ACT endpoint — so nothing is trusted until it&rsquo;s
          checked. Load a sample (each breaks a different rule), then hit Validate and read the verdict.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setRaw(GOOD_SAMPLE)}>
            <CheckCircleIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" weight="fill" /> Valid
            message
          </Button>
          {BAD_SAMPLES.map((s) => (
            <Button key={s.label} size="sm" variant="outline" title={s.hint} onClick={() => setRaw(s.json)}>
              {s.label}
            </Button>
          ))}
        </div>
        <Textarea rows={10} value={raw} onChange={(e) => setRaw(e.target.value)} className="font-mono text-xs" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Label className="flex cursor-pointer items-center gap-2 text-sm">
            <Switch checked={allowlist} onCheckedChange={setAllowlist} />
            Only accept known channels
          </Label>
          <Button onClick={() => run(raw, allowlist)}>Validate</Button>
        </div>
        {result ? (
          <div
            className={cn(
              "flex items-start gap-2 rounded-lg border p-3 text-sm",
              result.ok
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-destructive/30 bg-destructive/5",
            )}
          >
            {result.ok ? (
              <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" weight="fill" />
            ) : (
              <WarningIcon className="mt-0.5 size-4 shrink-0 text-destructive" weight="fill" />
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="font-medium">{result.ok ? "In you go — clean envelope" : "Turned away"}</div>
              {result.ok ? (
                <ActJsonView value={result.data} maxHeight="max-h-[260px]" label="InboundEnvelope" />
              ) : (
                <code className="font-mono text-xs text-destructive">{String(result.data)}</code>
              )}
            </div>
          </div>
        ) : null}
        <ForBuilders summary="For builders — what parseEnvelope enforces">
          <p className="text-xs leading-relaxed text-muted-foreground">
            <code className="font-mono">parseEnvelope()</code> (alias{" "}
            <code className="font-mono">validateEnvelope</code>) is the trust boundary: call it on any
            untrusted input <em>before</em> <code className="font-mono">ingestEnvelope()</code>. It rejects
            unknown enum values, non-http(s) URLs (an XSS sink), missing bodies, and bodies over 50,000
            characters; long strings are capped, arrays are capped at 100 items and action steps at 50. The
            connector set is <strong>open by default</strong> — pass{" "}
            <code className="font-mono">{"{ knownConnectors: [...KNOWN_CONNECTORS] }"}</code> to close it, as
            the toggle above does.
          </p>
        </ForBuilders>
      </CardContent>
    </Card>
  )
}
