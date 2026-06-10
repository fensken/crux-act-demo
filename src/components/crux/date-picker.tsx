"use client"

import * as React from "react"
import { format } from "date-fns"
import { CalendarBlankIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export function DatePicker({
  value,
  onChange,
  id,
  placeholder = "Pick a date",
  className,
}: {
  value?: Date
  onChange: (date?: Date) => void
  id?: string
  placeholder?: string
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            className={cn("h-7 w-full justify-start gap-2 font-normal", !value && "text-muted-foreground", className)}
          />
        }
      >
        <CalendarBlankIcon className="size-4" />
        {value ? format(value, "PPP") : placeholder}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-2">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(d) => {
            onChange(d)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
