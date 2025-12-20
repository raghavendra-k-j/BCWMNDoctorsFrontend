"use client"

import type { AppError } from "@/core/error/app-error"
import { Button } from "@/ui/components/button/button"
import { AlertCircle, RefreshCw } from "lucide-react"
import * as React from "react"
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "./alert-dialog"

export interface AppErrorDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  error?: AppError | null
  title?: string
  retryLabel?: string
  dismissLabel?: string
  onRetry?: () => void | Promise<void>
  onDismiss?: () => void
  showRetry?: boolean
  loading?: boolean
}

export function AppErrorDialog({
  open,
  onOpenChange,
  error,
  title = "Something went wrong",
  retryLabel = "Try Again",
  dismissLabel = "Dismiss",
  onRetry,
  onDismiss,
  showRetry = true,
  loading = false,
}: AppErrorDialogProps) {
  const [isRetrying, setIsRetrying] = React.useState(false)

  const handleRetry = async () => {
    if (!onRetry) {
      onOpenChange?.(false)
      return
    }

    try {
      setIsRetrying(true)
      const result = onRetry()

      if (result instanceof Promise) {
        await result
      }

      onOpenChange?.(false)
    } catch (error) {
      console.error("Retry action failed:", error)
      // Keep dialog open on error
    } finally {
      setIsRetrying(false)
    }
  }

  const handleDismiss = () => {
    onDismiss?.()
    onOpenChange?.(false)
  }

  // Use error message as the main title, or fallback to provided title
  const displayTitle = error?.message || title;
  const displayDescription = error?.description;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md">
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-destructive/10 shrink-0">
              <AlertCircle className="size-5 text-destructive" />
            </div>
            <div className="space-y-1.5 pt-0.5">
              <AlertDialogTitle className="text-lg">
                {displayTitle}
              </AlertDialogTitle>
              {displayDescription && (
                <AlertDialogDescription className="text-base text-secondary">
                  {displayDescription}
                </AlertDialogDescription>
              )}
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4 gap-2 sm:gap-0">
          {showRetry && onRetry && (
            <Button
              variant="default"
              onClick={handleRetry}
              disabled={isRetrying || loading}
              loading={isRetrying || loading}
            >
              <RefreshCw className="size-4 mr-1.5" />
              {retryLabel}
            </Button>
          )}
          <Button
            variant="outline"
            onClick={handleDismiss}
            disabled={isRetrying || loading}
          >
            {dismissLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
