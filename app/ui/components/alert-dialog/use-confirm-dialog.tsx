"use client"

import * as React from "react"
import { ConfirmationDialog, type ConfirmationDialogProps } from "./confirmation-dialog"
import { DeleteConfirmationDialog, type DeleteConfirmationDialogProps } from "./delete-confirmation-dialog"

export interface ConfirmDialogOptions extends Omit<ConfirmationDialogProps, "open" | "onOpenChange"> {
  // Additional options can be added here
}

export interface DeleteConfirmDialogOptions extends Omit<DeleteConfirmationDialogProps, "open" | "onOpenChange"> {
  // Additional options can be added here
}

interface UseConfirmDialogReturn {
  /**
   * Opens a confirmation dialog
   * @returns Promise that resolves when confirmed, rejects when cancelled
   */
  confirm: (options: ConfirmDialogOptions) => Promise<boolean>

  /**
   * Opens a delete confirmation dialog
   * @returns Promise that resolves when confirmed, rejects when cancelled
   */
  confirmDelete: (options: DeleteConfirmDialogOptions) => Promise<boolean>

  /**
   * The dialog component to render
   */
  ConfirmDialogComponent: React.ComponentType
}

/**
 * Hook for programmatic confirmation dialogs
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { confirm, confirmDelete, ConfirmDialogComponent } = useConfirmDialog()
 *
 *   const handleAction = async () => {
 *     try {
 *       await confirm({
 *         title: "Proceed?",
 *         description: "Are you sure you want to continue?",
 *       })
 *       // User confirmed
 *       console.log("Confirmed!")
 *     } catch {
 *       // User cancelled
 *       console.log("Cancelled")
 *     }
 *   }
 *
 *   const handleDelete = async () => {
 *     try {
 *       await confirmDelete({
 *         itemName: "user account",
 *       })
 *       // Proceed with deletion
 *     } catch {
 *       // User cancelled
 *     }
 *   }
 *
 *   return (
 *     <>
 *       <button onClick={handleAction}>Do Action</button>
 *       <button onClick={handleDelete}>Delete</button>
 *       <ConfirmDialogComponent />
 *     </>
 *   )
 * }
 * ```
 */
export function useConfirmDialog(): UseConfirmDialogReturn {
  const [dialogState, setDialogState] = React.useState<{
    open: boolean
    type: "confirm" | "delete"
    options: ConfirmDialogOptions | DeleteConfirmDialogOptions
    resolve: (value: boolean) => void
  } | null>(null)

  const confirm = React.useCallback((options: ConfirmDialogOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setDialogState({
        open: true,
        type: "confirm",
        options,
        resolve,
      })
    })
  }, [])

  const confirmDelete = React.useCallback((options: DeleteConfirmDialogOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setDialogState({
        open: true,
        type: "delete",
        options,
        resolve,
      })
    })
  }, [])

  const handleOpenChange = React.useCallback((open: boolean) => {
    if (!open && dialogState) {
      // Dialog was closed without confirmation
      dialogState.resolve(false)
      setDialogState(null)
    }
  }, [dialogState])

  const handleConfirm = React.useCallback(async () => {
    if (!dialogState) return

    const originalOnConfirm = dialogState.options.onConfirm

    if (originalOnConfirm) {
      try {
        await originalOnConfirm()
        dialogState.resolve(true)
      } catch (error) {
        dialogState.resolve(false)
        throw error
      }
    } else {
      dialogState.resolve(true)
    }

    setDialogState(null)
  }, [dialogState])

  const handleCancel = React.useCallback(() => {
    if (!dialogState) return

    const originalOnCancel = dialogState.options.onCancel
    originalOnCancel?.()

    dialogState.resolve(false)
    setDialogState(null)
  }, [dialogState])

  const ConfirmDialogComponent = React.useCallback(() => {
    if (!dialogState) return null

    const { open, type, options } = dialogState

    if (type === "delete") {
      return (
        <DeleteConfirmationDialog
          open={open}
          onOpenChange={handleOpenChange}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          {...(options as DeleteConfirmDialogOptions)}
        />
      )
    }

    return (
      <ConfirmationDialog
        open={open}
        onOpenChange={handleOpenChange}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        {...(options as ConfirmDialogOptions)}
      />
    )
  }, [dialogState, handleOpenChange, handleConfirm, handleCancel])

  return {
    confirm,
    confirmDelete,
    ConfirmDialogComponent,
  }
}
