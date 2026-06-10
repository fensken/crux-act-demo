"use client"

import * as React from "react"

import { CopyButton } from "@/components/crux/copy-button"
import { cn } from "@/lib/utils"

/**
 * A polished, terminal-style code block — dark in both themes (code reads
 * better dark), with a labeled header, copy action, and a slim scrollbar.
 */
export function CodeBlock({
  code,
  label,
  language = "ts",
  className,
  maxHeight = "max-h-[420px]",
}: {
  code: string
  label?: string
  language?: string
  className?: string
  maxHeight?: string
}) {
  return (
    <div
      className={cn(
        "group/code overflow-hidden rounded-xl border border-white/10 bg-zinc-950 shadow-sm ring-1 ring-black/5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-rose-500/80" />
          <span className="ml-2 font-mono text-[11px] tracking-wide text-zinc-400">
            {label ?? language}
          </span>
        </div>
        <CopyButton
          value={code}
          size="icon-sm"
          variant="ghost"
          className="text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
        />
      </div>
      <pre
        className={cn(
          "overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-zinc-100 selection:bg-rose-500/30",
          "[&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15 [&::-webkit-scrollbar-track]:bg-transparent",
          maxHeight,
        )}
      >
        <code>{code}</code>
      </pre>
    </div>
  )
}
