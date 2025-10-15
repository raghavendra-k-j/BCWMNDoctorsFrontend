"use client"

import * as React from "react"
import { ConfirmationDialog, type ConfirmationDialogProps } from "./confirmation-dialog"
import { AlertDialogTrigger } from "./alert-dialog"

export interface DeleteConfirmationDialogProps extends Omit<ConfirmationDialogProps, "variant"> {
  itemName?: string
  customMessage?: string
}

/**
 * A pre-configured delete confirmation dialog
 *
 * @example
 * ```tsx
 * <DeleteConfirmationDialog
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   itemName="user account"
 *   onConfirm={handleDelete}
 * />
 * ```
 */
export function DeleteConfirmationDialog({
  title,
  description,
  itemName = "this item",
  customMessage,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  ...props
}: DeleteConfirmationDialogProps) {
  const defaultTitle = title || "Delete Confirmation"
  const defaultDescription = customMessage || description || (
    <>
      Are you sure you want to delete <strong>{itemName}</strong>? This action cannot be undone.
    </>
  )

  return (
    <ConfirmationDialog
      title={defaultTitle}
      description={defaultDescription}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      variant="destructive"
      {...props}
    />
  )
}

export interface DeleteConfirmationTriggerProps extends DeleteConfirmationDialogProps {
  trigger: React.ReactNode
}

/**
 * Delete confirmation dialog with built-in trigger
 *
 * @example
 * ```tsx
 * <DeleteConfirmationTrigger
 *   trigger={<Button variant="destructive">Delete</Button>}
 *   itemName="user account"
 *   onConfirm={handleDelete}
 * />
 * ```
 */
export function DeleteConfirmationTrigger({
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  ...props
}: DeleteConfirmationTriggerProps) {
  const [internalOpen, setInternalOpen] = React.useState(false)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen
  const onOpenChange = isControlled ? controlledOnOpenChange : setInternalOpen

  return (
    <DeleteConfirmationDialog
      open={open}
      onOpenChange={onOpenChange}
      {...props}
    >
      <AlertDialogTrigger asChild>
        {trigger}
      </AlertDialogTrigger>
    </DeleteConfirmationDialog>
  )
}
