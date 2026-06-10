"use client"

import type { WorkObject } from "crux-act"

import { ReplyPanel } from "@/components/crux/reply-panel"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function ReplyDialog({
  work,
  open,
  onOpenChange,
  onReplied,
}: {
  work: WorkObject
  open: boolean
  onOpenChange: (open: boolean) => void
  onReplied?: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reply</DialogTitle>
          <DialogDescription className="truncate">Re: {work.title}</DialogDescription>
        </DialogHeader>
        <ReplyPanel
          work={work}
          onReplied={() => {
            onReplied?.()
            onOpenChange(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
