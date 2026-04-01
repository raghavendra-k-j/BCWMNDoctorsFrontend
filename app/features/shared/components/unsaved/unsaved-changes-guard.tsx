"use client"

import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog"
import { useEffect, useRef, useState } from "react"
import { useBlocker } from "react-router-dom"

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

    return (
        <>
            {renderedChildren}
            <ConfirmationDialog
                open={showUnsavedChangesDialog}
                onOpenChange={(open) => {
                    if (open) {
                        setShowUnsavedChangesDialog(true)
                        return
                    }
                    if (isResolvingDialogRef.current) {
                        isResolvingDialogRef.current = false
                        return
                    }
                    handleStayOnPage()
                }}
                title="Leave without saving?"
                description="Your unsaved changes will be lost. Are you sure you want to leave?"
                confirmLabel="Leave without Saving"
                cancelLabel="Stay on Page"
                onConfirm={handleDiscardChanges}
                onCancel={handleStayOnPage}
                variant="destructive"
            />
        </>
    )
}
