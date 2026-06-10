"use client"

import * as React from "react"

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface SelectOption {
  value: string
  label: React.ReactNode
}

/**
 * A small wrapper over the (Base UI) shadcn Select so call sites stay clean.
 * The current label is rendered straight into the trigger, which sidesteps Base
 * UI's value-mapping and is fully reliable.
 */
export function SelectField({
  value,
  onChange,
  options,
  id,
  className,
  placeholder = "Select…",
}: {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  id?: string
  className?: string
  placeholder?: React.ReactNode
}) {
  const current = options.find((o) => o.value === value)
  return (
    <Select value={value} onValueChange={(v) => onChange(String(v))}>
      <SelectTrigger id={id} className={cn("w-full", className)}>
        {current ? current.label : <span className="text-muted-foreground">{placeholder}</span>}
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
