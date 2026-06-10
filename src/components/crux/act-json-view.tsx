"use client"

import { CodeBlock } from "@/components/crux/code-block"

export function ActJsonView({
  value,
  className,
  label = "json",
  maxHeight = "max-h-[420px]",
}: {
  value: unknown
  className?: string
  label?: string
  maxHeight?: string
}) {
  const json = typeof value === "string" ? value : JSON.stringify(value, null, 2)
  return <CodeBlock code={json} label={label} className={className} maxHeight={maxHeight} />
}
