"use client"

import { Button } from "@/ui/components/button/button"
import * as React from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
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

  const buttonVariant = variant === "destructive" ? "destructive" : variant === "success" ? "success" : "default"

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {children}
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription className="text-base">
              {typeof description === "string" ? description : description}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          {showCancel && (
            <AlertDialogCancel onClick={handleCancel} disabled={isLoading || loading}>
              {cancelLabel}
            </AlertDialogCancel>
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
