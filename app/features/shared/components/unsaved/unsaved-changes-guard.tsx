"use client"

import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog"
import { useEffect, useState } from "react"
import { useBlocker } from "react-router-dom"

interface UnsavedChangesGuardProps {
    hasUnsavedChanges: () => boolean
    children: React.ReactNode
}

export function UnsavedChangesGuard({ hasUnsavedChanges, children }: UnsavedChangesGuardProps) {
    const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false)

    const blocker = useBlocker(({ currentLocation, nextLocation }) =>
        hasUnsavedChanges() && currentLocation.pathname !== nextLocation.pathname
    )

    useEffect(() => {
        if (blocker.state === "blocked") {
            setShowUnsavedChangesDialog(true)
        }
    }, [blocker.state])

    const handleDiscardChanges = () => {
        setShowUnsavedChangesDialog(false)
        blocker.proceed?.()
    }

    const handleStayOnPage = () => {
        setShowUnsavedChangesDialog(false)
        blocker.reset?.()
    }

    return (
        <>
            {children}
            <ConfirmationDialog
                open={showUnsavedChangesDialog}
                onOpenChange={setShowUnsavedChangesDialog}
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