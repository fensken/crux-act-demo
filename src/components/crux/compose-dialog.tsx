"use client"

import { ComposeForm } from "@/components/crux/compose-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function ComposeDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Compose a message</DialogTitle>
          <DialogDescription>
            Send a message to the other person. Fill in the details yourself, or just write it and let ACT
            sort out what it is.
          </DialogDescription>
        </DialogHeader>
        <ComposeForm onSent={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
