"use client"

import * as React from "react"
import { CaretRightIcon, WrenchIcon } from "@phosphor-icons/react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"

/**
 * Tucks the technical layer (code, JSON, builder notes) behind a consistent
 * disclosure so every section reads plain-language-first. Closed by default —
 * non-technical readers never hit a wall of code they didn't ask for.
 */
export function ForBuilders({
  summary = "For builders — see the code",
  className,
  children,
}: {
  summary?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Collapsible className={cn("rounded-xl border border-dashed bg-muted/20", className)}>
      <CollapsibleTrigger className="group flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        <CaretRightIcon className="size-3.5 shrink-0 transition-transform group-aria-expanded:rotate-90" />
        <WrenchIcon className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{summary}</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="space-y-3 px-3.5 pb-3.5">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
