"use client"

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog"
import { Button } from "@/ui/components/button"
import { AlertCircle } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { useBlocker } from "react-router-dom"
import { baseNamespace } from "@/i18n/namespaces"

type UnsavedChangesGuardRenderProps = {
    confirmDiscardChanges: (action: () => void) => void
}

interface UnsavedChangesGuardProps {
    hasUnsavedChanges: () => boolean
    children: React.ReactNode | ((props: UnsavedChangesGuardRenderProps) => React.ReactNode)
}

export function UnsavedChangesGuard({ hasUnsavedChanges, children }: UnsavedChangesGuardProps) {
    const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false)
    const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)
    const isResolvingDialogRef = useRef(false)

    const blocker = useBlocker(({ currentLocation, nextLocation }) =>
        hasUnsavedChanges() && currentLocation.pathname !== nextLocation.pathname
    )

    useEffect(() => {
        if (blocker.state === "blocked") {
            setShowUnsavedChangesDialog(true)
        }
    }, [blocker.state])

    const handleDiscardChanges = () => {
        isResolvingDialogRef.current = true
        setShowUnsavedChangesDialog(false)
        const action = pendingAction
        setPendingAction(null)
        if (action) {
            action()
            return
        }
        blocker.proceed?.()
    }

    const handleStayOnPage = () => {
        isResolvingDialogRef.current = true
        setShowUnsavedChangesDialog(false)
        setPendingAction(null)
        blocker.reset?.()
    }

    const confirmDiscardChanges = (action: () => void) => {
        if (!hasUnsavedChanges()) {
            action()
            return
        }

        setPendingAction(() => action)
        setShowUnsavedChangesDialog(true)
    }

    const renderedChildren =
        typeof children === "function"
            ? children({ confirmDiscardChanges })
            : children

    const { t } = useTranslation(baseNamespace);

    return (
        <>
            {renderedChildren}
            <AlertDialog open={showUnsavedChangesDialog} onOpenChange={(open) => {
                if (open) {
                    setShowUnsavedChangesDialog(true)
                    return
                }
                if (isResolvingDialogRef.current) {
                    isResolvingDialogRef.current = false
                    return
                }
                handleStayOnPage()
            }}>
                <AlertDialogContent
                    className="max-w-sm overflow-hidden p-0 gap-0 flex flex-col max-h-[85dvh]"
                    style={{ borderRadius: "var(--dialog-border-radius)" }}
                >
                    <div className="flex-1 min-h-0 overflow-y-auto">
                        <div className="px-5 pt-6 pb-5">
                            <AlertDialogHeader className="items-center gap-2 text-center space-y-0">
                                <AlertDialogMedia
                                    className="relative"
                                    style={{
                                        width: "var(--dialog-status-icon-size)",
                                        height: "var(--dialog-status-icon-size)",
                                        borderRadius: "var(--dialog-status-icon-radius)",
                                        backgroundColor: "var(--color-warning-100)",
                                    }}
                                >
                                    <AlertCircle
                                        className="relative"
                                        style={{
                                            color: "var(--color-warning-600)",
                                            width: "var(--dialog-status-icon-inner-size)",
                                            height: "var(--dialog-status-icon-inner-size)",
                                        }}
                                    />
                                </AlertDialogMedia>

                                <AlertDialogTitle
                                    style={{
                                        fontSize: "var(--dialog-title-font-size)",
                                        fontWeight: "var(--dialog-title-font-weight)",
                                        lineHeight: "var(--dialog-title-line-height)",
                                    }}
                                >
                                    {t("unsavedChangesDialog.title")}
                                </AlertDialogTitle>

                                <AlertDialogDescription
                                    className="text-secondary"
                                    style={{
                                        fontSize: "var(--dialog-body-font-size)",
                                        lineHeight: "var(--dialog-body-line-height)",
                                    }}
                                >
                                    {t("unsavedChangesDialog.description")}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                        </div>
                    </div>

                    <AlertDialogFooter
                        className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0"
                        style={{ backgroundColor: "var(--dialog-footer-bg)" }}
                    >
                        <Button variant="outline" onClick={handleStayOnPage}>
                            {t("unsavedChangesDialog.primaryAction")}
                        </Button>
                        <Button variant="destructive" onClick={handleDiscardChanges}>
                            {t("unsavedChangesDialog.secondaryAction")}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
