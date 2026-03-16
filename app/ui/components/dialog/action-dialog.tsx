"use client"

import * as DialogPrimitive from "@radix-ui/react-dialog"
import * as React from "react"

import { cn } from "@/ui/utils/cn"
import { Button } from "../button"
import { X } from "lucide-react"

function ActionDialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="action-dialog" {...props} />
}

function ActionDialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="action-dialog-portal" {...props} />
}

function ActionDialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="action-dialog-close" {...props} />
}


function ActionDialogCloseButton({ onClose }: { onClose?: () => void }) {
  return (
    <Button onClick={onClose} variant={"ghost"}>
      <X className="size-4" />
    </Button>
  );
}

function ActionDialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="action-dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-(--dialog-backdrop) data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className
      )}
      {...props}
    />
  )
}

function ActionDialogContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <ActionDialogPortal data-slot="action-dialog-portal">
      <ActionDialogOverlay />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
        <DialogPrimitive.Content
          data-slot="action-dialog-content"
          className={cn(
            "rounded-(--dialog-border-radius)",
            "focus:outline-none focus-visible:outline-none",
            "border-default bg-surface shadow-2xl duration-200",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            "w-full max-w-md flex flex-col max-h-[min(90vh,_800px)] overflow-hidden",
            className
          )}
          {...props}
        >
          {children}
        </DialogPrimitive.Content>
      </div>
    </ActionDialogPortal>
  )
}

function ActionDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="action-dialog-header"
      className={cn(
        "flex flex-row space-y-1.5 px-4 py-2 min-h-12 items-center justify-between border-b border-default",
        className
      )}
      {...props}
    />
  )
}

function ActionDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="action-dialog-footer"
      className={cn(
        "flex justify-end space-x-2 px-4 py-3 border-t border-default",
        className
      )}
      {...props}
    />
  )
}

function ActionDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="action-dialog-title"
      className={cn(
        "text-lg font-bold leading-none tracking-tight",
        className
      )}
      {...props}
    />
  )
}


function ActionDialogBody({ children, className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="action-dialog-body"
      className={cn(
        "flex-1 h-full overflow-y-auto",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}




export {
  ActionDialog,
  ActionDialogClose,
  ActionDialogContent,
  ActionDialogFooter,
  ActionDialogHeader,
  ActionDialogOverlay,
  ActionDialogPortal,
  ActionDialogTitle,
  ActionDialogCloseButton,
  ActionDialogBody
}