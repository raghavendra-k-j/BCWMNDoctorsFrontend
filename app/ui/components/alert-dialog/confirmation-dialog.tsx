"use client"

import { Button } from "@/ui/components/button/button"
import * as React from "react"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./alert-dialog"

export interface ConfirmationDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title?: string
  description?: string | React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  onConfirm?: () => void | Promise<void>
  onCancel?: () => void
  variant?: "default" | "destructive" | "success"
  children?: React.ReactNode
  showCancel?: boolean
  loading?: boolean
}

/** Generic confirmation dialog. */
export function ConfirmationDialog({
  open,
  onOpenChange,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmLabel = "Continue",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  variant = "default",
  children,
  showCancel = true,
  loading = false,
}: ConfirmationDialogProps) {
  const [isLoading, setIsLoading] = React.useState(false)

  const handleConfirm = async () => {
    if (!onConfirm) {
      onOpenChange?.(false)
      return
    }

    try {
      setIsLoading(true)
      const result = onConfirm()

      if (result instanceof Promise) {
        await result
      }

      onOpenChange?.(false)
    } catch (error) {
      console.error("Confirmation action failed:", error)
      // Keep dialog open on error
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    onCancel?.()
    onOpenChange?.(false)
  }

  const buttonVariant =
    variant === "destructive" ? "destructive" : variant === "success" ? "success" : "default"

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {children}
      <AlertDialogContent className="max-w-md flex flex-col max-h-[85dvh]">
        <AlertDialogHeader className="shrink-0">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription className="text-sm leading-relaxed">
              {typeof description === "string" ? description : description}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>

        <AlertDialogFooter className="flex-row justify-end gap-2 pt-2 sm:space-x-0 shrink-0">
          {showCancel && (
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading || loading}
            >
              {cancelLabel}
            </Button>
          )}
          <Button
            variant={buttonVariant}
            onClick={handleConfirm}
            disabled={isLoading || loading}
            loading={isLoading || loading}
          >
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
