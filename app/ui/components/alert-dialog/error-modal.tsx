"use client"

import { baseNamespace } from "@/i18n/namespaces"
import { Button } from "@/ui/components/button/button"
import { AlertCircle, RefreshCw } from "lucide-react"
import { useTranslation } from "react-i18next"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "./alert-dialog"

export interface ErrorModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title?: string
  description?: string
  retryLabel?: string
  dismissLabel?: string
  onRetry?: () => void
  onDismiss?: () => void
}

export function ErrorModal({
  open,
  onOpenChange,
  title,
  description,
  retryLabel,
  dismissLabel,
  onRetry,
  onDismiss,
}: ErrorModalProps) {
  const { t } = useTranslation(baseNamespace)

  const defaultTitle = t("errorModal.title")
  const defaultDescription = t("errorModal.description")
  const defaultRetryLabel = t("errorModal.actionRetry")
  const defaultDismissLabel = t("errorModal.actionDismiss")

  const handleRetry = () => {
    onRetry?.()
  }

  const handleDismiss = () => {
    onDismiss?.()
    onOpenChange?.(false)
  }

  const displayTitle = title || defaultTitle
  const displayDescription = description || defaultDescription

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
          {onRetry && (
            <Button
              variant="default"
              onClick={handleRetry}
            >
              <RefreshCw className="size-4 mr-1.5" />
              {retryLabel || defaultRetryLabel}
            </Button>
          )}
          {onDismiss && (
            <Button
              variant="outline"
              onClick={handleDismiss}
            >
              {dismissLabel || defaultDismissLabel}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
