"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarBlankIcon,
  GithubLogoIcon,
  ListChecksIcon,
  PackageIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react"
import {
  ACT_VERSION,
  ATTACHMENT_KINDS,
  bucketOf,
  INTENTS,
  KNOWN_CONNECTORS,
  PRIORITIES,
  REPLY_INTENTS,
  STATUSES,
  VIEWS,
  type Priority,
  type Status,
  type WorkObject,
} from "crux-act"

import { IntentBadge, PriorityBadge, StatusBadge } from "@/components/crux/badges"
import { PageIntro } from "@/components/crux/page-intro"
import { Section } from "@/components/crux/section"
import { SelectField } from "@/components/crux/select-field"
import { FadeIn } from "@/components/motion"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import { VIEW_ICON } from "@/lib/crux/presentation"

const INTENT_MEANING: Record<string, string> = {
  task: "Something to do",
  request: "Someone is asking you for something",
  decision: "A call only you can make",
  update: "FYI — understand, no action",
}
const PRIORITY_MEANING: Record<string, string> = {
  low: "Whenever / FYI",
  medium: "Normal",
  high: "Urgent or deadline-bound",
}
const STATUS_MEANING: Record<string, string> = {
  new: "Just arrived, untriaged",
  actionable: "Ready to be worked",
  in_progress: "Being worked",
  waiting: "Blocked on someone else",
  done: "Resolved",
}

const GUARDRAILS = [
  "body ≤ 50,000 characters",
  "subject ≤ 2,000 characters",
  "≤ 100 links & attachments",
  "≤ 50 action steps",
  "http(s) URLs only — javascript:/data: blocked",
  "unknown enum values rejected",
]

const ACT_MESSAGE = `interface ActMessage {
  act: string         // protocol version, e.g. "act/1.0"
  id: string
  intent: "task" | "request" | "decision" | "update"
  summary: string     // short, imperative, actionable title
  body: string        // human-readable detail
  priority: "low" | "medium" | "high"
  status: "new" | "actionable" | "in_progress" | "waiting" | "done"
  action: { required: boolean; steps?: string[]; dueAt?: string }
  sender: { name: string; handle: string }
  recipient: { name: string; handle: string }
  thread?: string
  attachments?: Attachment[]
  links?: LinkRef[]
  createdAt: string   // ISO 8601
}`

function FieldCard({
  name,
  question,
  children,
}: {
  name: string
  question: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col rounded-xl border bg-card p-4 shadow-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <code className="font-mono text-sm font-semibold text-rose-600 dark:text-rose-400">{name}</code>
        <span className="text-xs text-muted-foreground italic">{question}</span>
      </div>
      <div className="mt-3 flex-1 space-y-2">{children}</div>
    </div>
  )
}

export default function ProtocolPage() {
  return (
    <>
      <PageHeader title="Reference" description="The ACT spec — rendered straight from the package">
        <Button size="sm" variant="outline" render={<Link href="https://www.npmjs.com/package/crux-act" target="_blank" />}>
          <PackageIcon /> npm
        </Button>
        <Button size="sm" variant="outline" render={<Link href="https://github.com/fensken/crux-act" target="_blank" />}>
          <GithubLogoIcon /> GitHub
        </Button>
      </PageHeader>

      <FadeIn className="mx-auto w-full max-w-4xl space-y-12 p-4 pb-28 sm:p-6">
        <PageIntro
          icon={BookOpenIcon}
          eyebrow="Reference"
          title="The whole standard fits on one page."
          lede={
            <>
              Four fields make a message self-describing; everything else follows from them. What you see
              below isn&rsquo;t a copy of the spec — the enums, views, and reply types render live from the
              package&rsquo;s own <code className="font-mono text-xs">as const</code> arrays, the single source
              of truth its types and JSON Schema derive from. This page can&rsquo;t drift from the code.
            </>
          }
        >
          <span className="inline-flex items-center gap-1.5 rounded-md border bg-background/60 px-2 py-1 font-mono text-xs backdrop-blur">
            {ACT_VERSION}
          </span>
        </PageIntro>

        <Section
          id="fields"
          title="The four fields"
          description="Every ACT message answers four questions up front — the four things an email makes you dig for."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldCard name="intent" question="Why did this arrive?">
              {INTENTS.map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-28 shrink-0">
                    <IntentBadge type={i} />
                  </div>
                  <span className="text-xs text-muted-foreground">{INTENT_MEANING[i]}</span>
                </div>
              ))}
            </FieldCard>
            <FieldCard name="priority" question="How much does it matter?">
              {PRIORITIES.map((p) => (
                <div key={p} className="flex items-center gap-3">
                  <div className="w-28 shrink-0">
                    <PriorityBadge priority={p} />
                  </div>
                  <span className="text-xs text-muted-foreground">{PRIORITY_MEANING[p]}</span>
                </div>
              ))}
            </FieldCard>
            <FieldCard name="status" question="Where does it stand?">
              {STATUSES.map((s) => (
                <div key={s} className="flex items-center gap-3">
                  <div className="w-28 shrink-0">
                    <StatusBadge status={s} />
                  </div>
                  <span className="text-xs text-muted-foreground">{STATUS_MEANING[s]}</span>
                </div>
              ))}
            </FieldCard>
            <FieldCard name="action" question="What exactly do I do?">
              <div className="space-y-2 rounded-lg border bg-muted/20 p-3">
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <ListChecksIcon className="size-3.5 text-rose-500" /> required: true
                </div>
                {["Review the changelog", "Approve or hold the release"].map((s) => (
                  <div key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="flex size-3.5 items-center justify-center rounded-[4px] border border-rose-500/50" />
                    {s}
                  </div>
                ))}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarBlankIcon className="size-3.5" /> dueAt: Friday, 5 PM
                </div>
              </div>
              <p className="text-xs text-pretty text-muted-foreground">
                The part email can&rsquo;t express: an explicit checklist with a deadline —{" "}
                <code className="font-mono">{"{ required, steps[], dueAt }"}</code>.
              </p>
            </FieldCard>
          </div>
        </Section>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Section
            id="views"
            title="Board views"
            description="Status + priority decide where each item lands — that's the whole ranking."
          >
            <Card>
              <CardContent className="space-y-2">
                {VIEWS.map((v) => {
                  const Icon = VIEW_ICON[v.id]
                  return (
                    <div key={v.id} className="flex items-center gap-3 rounded-md border p-2.5">
                      <Icon className="size-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">{v.title}</div>
                        <div className="text-xs text-muted-foreground">{v.description}</div>
                      </div>
                    </div>
                  )
                })}
                <BucketOfDemo />
              </CardContent>
            </Card>
          </Section>

          <Section
            id="replies"
            title="Typed replies"
            description="A reply is itself an ACT message — its type moves the thread to the right state on both sides."
          >
            <Card>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reply</TableHead>
                      <TableHead>Thread →</TableHead>
                      <TableHead>Meaning</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {REPLY_INTENTS.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="text-sm font-medium">{r.label}</TableCell>
                        <TableCell>
                          <StatusBadge status={r.sets} />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.hint}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Section>
        </div>

        <Section
          id="message"
          title="The ACT message"
          description="The canonical unit of the protocol — what every channel bridges into and every native app exchanges."
        >
          <Card>
            <CardContent className="space-y-4">
              <pre className="overflow-auto rounded-lg border bg-muted/50 p-3 font-mono text-xs leading-relaxed">
                <code>{ACT_MESSAGE}</code>
              </pre>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>attachment kinds:</span>
                {ATTACHMENT_KINDS.map((k) => (
                  <span key={k} className="rounded border bg-muted px-1.5 py-0.5 font-mono">
                    {k}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>
                  known connectors <span className="text-muted-foreground/70">(shipped ids — the set is open)</span>:
                </span>
                {KNOWN_CONNECTORS.map((c) => (
                  <span key={c} className="rounded border bg-muted px-1.5 py-0.5 font-mono">
                    {c}
                  </span>
                ))}
              </div>
              <div className="rounded-xl border border-dashed p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <ShieldCheckIcon className="size-4 text-rose-500" weight="fill" /> Guardrails — enforced by{" "}
                  <code className="font-mono">parseEnvelope()</code> at the trust boundary
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {GUARDRAILS.map((g) => (
                    <span key={g} className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs text-muted-foreground">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-dashed p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <span className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[11px]">{ACT_VERSION}</span>
                  Versioning
                </div>
                <p className="mt-2 text-xs text-pretty text-muted-foreground">
                  Versioned as <code className="font-mono">act/MAJOR.MINOR</code>. Additive fields bump the
                  minor; breaking changes bump the major; clients ignore unknown fields, so a newer sender and
                  an older reader still understand each other.
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                The full spec ships in the package as <code className="font-mono">PROTOCOL.md</code> (act/1.0).
              </p>
            </CardContent>
          </Card>
        </Section>
      </FadeIn>
    </>
  )
}

// Live demonstration of the package's pure `bucketOf()` rule: status + priority
// (+ snoozed) decide which view a Work Object lands in. The board's sidebar
// counts and filters are built on exactly this function.
function BucketOfDemo() {
  const [status, setStatus] = React.useState<Status>("new")
  const [priority, setPriority] = React.useState<Priority>("high")
  const [snoozed, setSnoozed] = React.useState(false)

  const demoWork: WorkObject = {
    id: "demo",
    source: "api",
    type: "task",
    title: "",
    content: "",
    priority,
    status,
    timestamp: "",
    from: "",
    snoozed,
  }
  const view = bucketOf(demoWork)
  const meta = VIEWS.find((v) => v.id === view)
  const Icon = VIEW_ICON[view]

  return (
    <div className="mt-3 space-y-3 rounded-lg border bg-muted/20 p-3">
      <div className="text-xs font-medium">
        Try it — <code className="font-mono">bucketOf(work)</code>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label className="text-xs">status</Label>
          <SelectField
            className="w-36"
            value={status}
            onChange={(v) => setStatus(v as Status)}
            options={STATUSES.map((s) => ({ value: s, label: s }))}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">priority</Label>
          <SelectField
            className="w-28"
            value={priority}
            onChange={(v) => setPriority(v as Priority)}
            options={PRIORITIES.map((p) => ({ value: p, label: p }))}
          />
        </div>
        <Label className="flex h-9 cursor-pointer items-center gap-2 text-sm">
          <Switch checked={snoozed} onCheckedChange={setSnoozed} /> snoozed
        </Label>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <ArrowRightIcon className="size-4 text-muted-foreground" />
        <span className="text-muted-foreground">lands in</span>
        <span className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 font-medium">
          <Icon className="size-4 text-rose-500" />
          {meta?.title ?? view}
        </span>
      </div>
    </div>
  )
}
