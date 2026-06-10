"use client"

import * as React from "react"
import { toast } from "sonner"
import { PlusIcon, TrashIcon } from "@phosphor-icons/react"
import {
  allConnectors,
  heuristicClassifier,
  INTENTS,
  PRIORITIES,
  PRIORITY_LABEL,
  TYPE_LABEL,
  type LinkRef,
  type Priority,
  type WorkType,
} from "crux-act"

import { IntentBadge, PriorityBadge } from "@/components/crux/badges"
import { DatePicker } from "@/components/crux/date-picker"
import { SelectField } from "@/components/crux/select-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useStore, type ComposeInput } from "@/lib/store/store-context"

export function ComposeForm({ onSent }: { onSent?: () => void }) {
  const { accounts, currentAccount, sendInApp } = useStore()
  const others = accounts.filter((a) => a.id !== currentAccount?.id)

  const [mode, setMode] = React.useState<"native" | "bridged">("native")
  const [to, setTo] = React.useState(others[0]?.id ?? "")
  const [connector, setConnector] = React.useState("api")
  const [subject, setSubject] = React.useState("")
  const [body, setBody] = React.useState("")
  const [intent, setIntent] = React.useState<WorkType>("request")
  const [priority, setPriority] = React.useState<Priority>("medium")
  const [required, setRequired] = React.useState(true)
  const [steps, setSteps] = React.useState<string[]>([""])
  const [linksRaw, setLinksRaw] = React.useState("")
  const [due, setDue] = React.useState<Date | undefined>(undefined)

  const connectors = allConnectors()
  const inferred = heuristicClassifier({ subject, body, text: `${subject} ${body}`.toLowerCase() })
  const effIntent = mode === "native" ? intent : inferred.type
  const effPriority = mode === "native" ? priority : inferred.priority

  function setStep(i: number, v: string) {
    setSteps((s) => s.map((x, idx) => (idx === i ? v : x)))
  }

  function send() {
    if (!currentAccount) return
    if (!to) return toast.error("Pick who to send to")
    if (!body.trim()) return toast.error("Write a message first")

    const cleanedSteps = steps.map((s) => s.trim()).filter(Boolean)
    const links: LinkRef[] = linksRaw
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((url) => ({ url }))

    const input: ComposeInput =
      mode === "native"
        ? {
            connector,
            subject: subject.trim() || undefined,
            body: body.trim(),
            intent,
            priority,
            action: {
              required,
              steps: cleanedSteps.length ? cleanedSteps : undefined,
              dueAt: due ? due.toISOString() : undefined,
            },
            links: links.length ? links : undefined,
          }
        : { connector, subject: subject.trim() || undefined, body: body.trim() }

    const res = sendInApp(currentAccount.id, to, input)
    if (!res.ok) return toast.error("Couldn't send that", { description: res.error })

    const toName = others.find((a) => a.id === to)?.name ?? "recipient"
    toast.success(`Sent to ${toName}`, {
      description: "Find it under Sent — or switch accounts to see it arrive.",
    })
    setBody("")
    setSubject("")
    setSteps([""])
    setLinksRaw("")
    setDue(undefined)
    onSent?.()
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="to">To</Label>
          <SelectField
            id="to"
            value={to}
            onChange={setTo}
            options={others.map((a) => ({ value: a.id, label: a.name }))}
            placeholder={others.length ? "Select…" : "No other accounts"}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="connector">Channel</Label>
          <SelectField
            id="connector"
            value={connector}
            onChange={setConnector}
            options={connectors.map((c) => ({ value: c.id, label: c.label }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Tabs value={mode} onValueChange={(v) => setMode(v as "native" | "bridged")}>
          <TabsList>
            <TabsTrigger value="native">Set the details</TabsTrigger>
            <TabsTrigger value="bridged">Just write it</TabsTrigger>
          </TabsList>
        </Tabs>
        <p className="text-xs text-pretty text-muted-foreground">
          {mode === "native"
            ? "You choose what it is, how urgent it is, and the steps — total clarity (native mode)."
            : "Just write a normal message and ACT works out what it is and how urgent (bridged mode)."}
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="subject">Subject (optional)</Label>
        <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Short title" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="body">Message</Label>
        <Textarea
          id="body"
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={mode === "bridged" ? "Just write naturally — ACT figures out the rest…" : "Write your message…"}
        />
      </div>

      {mode === "native" ? (
        <div className="space-y-4 rounded-lg border p-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="intent">Intent</Label>
              <SelectField
                id="intent"
                value={intent}
                onChange={(v) => setIntent(v as WorkType)}
                options={INTENTS.map((i) => ({ value: i, label: TYPE_LABEL[i] }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="priority">Priority</Label>
              <SelectField
                id="priority"
                value={priority}
                onChange={(v) => setPriority(v as Priority)}
                options={PRIORITIES.map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="required" className="cursor-pointer">
              Action required
            </Label>
            <Switch id="required" checked={required} onCheckedChange={setRequired} />
          </div>

          <div className="space-y-2">
            <Label>Action steps</Label>
            {steps.map((s, i) => (
              <div key={i} className="flex gap-2">
                <Input value={s} onChange={(e) => setStep(i, e.target.value)} placeholder={`Step ${i + 1}`} />
                <Button type="button" size="icon" variant="ghost" onClick={() => setSteps((arr) => arr.filter((_, idx) => idx !== i))}>
                  <TrashIcon />
                </Button>
              </div>
            ))}
            <Button type="button" size="sm" variant="outline" onClick={() => setSteps((s) => [...s, ""])}>
              <PlusIcon /> Add step
            </Button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="links">Links (one URL per line)</Label>
            <Textarea
              id="links"
              rows={2}
              value={linksRaw}
              onChange={(e) => setLinksRaw(e.target.value)}
              placeholder="https://acme.com/doc"
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="due">Due (optional)</Label>
            <DatePicker id="due" value={due} onChange={setDue} placeholder="No due date" />
          </div>
        </div>
      ) : null}

      <div className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2">
        <span className="text-xs text-muted-foreground">
          {mode === "bridged" ? "ACT will sort it as" : "Will arrive as"}
        </span>
        <div className="flex items-center gap-1.5">
          <IntentBadge type={effIntent} />
          <PriorityBadge priority={effPriority} />
        </div>
      </div>

      <Button onClick={send} disabled={others.length === 0} className="w-full">
        Send message
      </Button>
    </div>
  )
}
