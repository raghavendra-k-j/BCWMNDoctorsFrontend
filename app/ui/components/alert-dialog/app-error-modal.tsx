"use client"

import type { AppError } from "@/core/error/app-error"
import { ErrorModal } from "./error-modal"

export interface AppErrorModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  error?: AppError | null
  retryLabel?: string
  dismissLabel?: string
  onRetry?: () => void
  onDismiss?: () => void
}

export function AppErrorModal({
  open,
  onOpenChange,
  error,
  retryLabel,
  dismissLabel,
  onRetry,
  onDismiss,
}: AppErrorModalProps) {
  return (
    <ErrorModal
      open={open}
      onOpenChange={onOpenChange}
      title={error?.message}
      description={error?.description ?? undefined}
      retryLabel={retryLabel}
      dismissLabel={dismissLabel}
      onRetry={onRetry}
      onDismiss={onDismiss}
    />
  )
}
