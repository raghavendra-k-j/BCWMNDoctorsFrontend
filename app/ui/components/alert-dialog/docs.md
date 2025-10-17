# Alert Dialog

A modal dialog that interrupts the user with important content and expects a response.

## Installation

### Dependencies

```bash
npm install @radix-ui/react-alert-dialog
```

### Component Files

The alert dialog component consists of:
- `alert-dialog.tsx` - Main component implementation
- `index.ts` - Re-exports for clean imports
- `docs.md` - This documentation file

## Usage

```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/ui/components/alert-dialog"
```

## Example

```tsx
<AlertDialog>
  <AlertDialogTrigger>Open</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This action cannot be undone. This will permanently delete your account
        and remove your data from our servers.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction>Continue</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Components

### AlertDialog
The root component that manages the alert dialog state.

### AlertDialogTrigger
The button that triggers the alert dialog.

### AlertDialogContent
The content container for the alert dialog. Uses your project's design tokens:
- `bg-surface` for background
- `border` for border styling
- `shadow-lg` for elevation

### AlertDialogHeader
Container for the title and description, with proper spacing.

### AlertDialogTitle
The title of the alert dialog.

### AlertDialogDescription
The description text explaining the alert. Uses `text-muted-foreground` for secondary text styling.

### AlertDialogFooter
Container for action buttons with responsive layout (stacks on mobile, row on desktop).

### AlertDialogAction
The primary action button. Inherits from your Button component's default variant.

### AlertDialogCancel
The cancel button. Uses the outline variant from your Button component.

## Design Tokens

This component integrates with your project's design system:
- Uses `bg-surface` from your color tokens
- Applies `shadow-lg` for elevation
- Inherits button styles from `buttonVariants()`
- Uses semantic text colors like `text-muted-foreground`
- Applies standard border and radius from design tokens

---

## Easy-to-Use Wrappers

For common use cases, we provide convenient wrapper components and hooks that simplify the AlertDialog usage.

### ConfirmationDialog

A simple wrapper for general confirmation dialogs with built-in state management and loading states.

```tsx
import { ConfirmationDialog } from "@/ui/components/alert-dialog"

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false)

  const handleConfirm = async () => {
    // Perform async action
    await saveData()
  }

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Save Changes</button>
      <ConfirmationDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Save Changes?"
        description="Are you sure you want to save these changes?"
        confirmLabel="Save"
        cancelLabel="Cancel"
        onConfirm={handleConfirm}
        variant="default" // or "destructive" or "success"
      />
    </>
  )
}
```

**Props:**
- `open` - Controlled open state
- `onOpenChange` - Callback when open state changes
- `title` - Dialog title (default: "Are you sure?")
- `description` - Dialog description (string or React node)
- `confirmLabel` - Confirm button text (default: "Continue")
- `cancelLabel` - Cancel button text (default: "Cancel")
- `onConfirm` - Callback when confirmed (supports async)
- `onCancel` - Callback when cancelled
- `variant` - Button variant: "default" | "destructive" | "success"
- `showCancel` - Show cancel button (default: true)
- `loading` - External loading state

---

### DeleteConfirmationDialog

Pre-configured delete confirmation dialog with destructive styling.

```tsx
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog"

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false)

  const handleDelete = async () => {
    await deleteUser(userId)
  }

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Delete User</button>
      <DeleteConfirmationDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        itemName="user account"
        onConfirm={handleDelete}
      />
    </>
  )
}
```

**Props:**
- All props from `ConfirmationDialog` except `variant` (always "destructive")
- `itemName` - Name of the item being deleted (default: "this item")
- `customMessage` - Custom message instead of default

---

### DeleteConfirmationTrigger

Delete confirmation with built-in trigger button.

```tsx
import { DeleteConfirmationTrigger } from "@/ui/components/alert-dialog"
import { Button } from "@/ui/components/button"
import { Trash2 } from "lucide-react"

function MyComponent() {
  const handleDelete = async () => {
    await deleteUser(userId)
  }

  return (
    <DeleteConfirmationTrigger
      trigger={
        <Button variant="destructive" size="icon">
          <Trash2 />
        </Button>
      }
      itemName="user account"
      onConfirm={handleDelete}
    />
  )
}
```

---

### useConfirmDialog Hook

Programmatic confirmation dialogs for maximum flexibility.

```tsx
import { useConfirmDialog } from "@/ui/components/alert-dialog"

function MyComponent() {
  const { confirm, confirmDelete, ConfirmDialogComponent } = useConfirmDialog()

  const handleSave = async () => {
    try {
      await confirm({
        title: "Save Changes?",
        description: "Are you sure you want to save these changes?",
        confirmLabel: "Save",
        variant: "success",
      })

      // User confirmed - proceed with action
      await saveData()
      console.log("Saved!")
    } catch {
      // User cancelled
      console.log("Cancelled")
    }
  }

  const handleDelete = async () => {
    try {
      await confirmDelete({
        itemName: "user account",
      })

      // User confirmed - proceed with deletion
      await deleteUser(userId)
    } catch {
      // User cancelled
    }
  }

  return (
    <>
      <button onClick={handleSave}>Save</button>
      <button onClick={handleDelete}>Delete</button>

      {/* Render the dialog component */}
      <ConfirmDialogComponent />
    </>
  )
}
```

**Return Value:**
- `confirm(options)` - Opens a confirmation dialog, returns a Promise
- `confirmDelete(options)` - Opens a delete confirmation dialog, returns a Promise
- `ConfirmDialogComponent` - Component to render the dialog

**Hook Benefits:**
- Promise-based API for async/await usage
- No need to manage open state
- Call from anywhere in your component
- Try/catch pattern for confirm/cancel handling

---

## When to Use What?

### Use Base AlertDialog when:
- You need full control over the dialog structure
- You have custom layouts or complex content
- You're building your own wrapper component

### Use ConfirmationDialog when:
- You need a simple yes/no confirmation
- You want different variants (default, destructive, success)
- You need controlled state management

### Use DeleteConfirmationDialog when:
- You're confirming deletion actions
- You want consistent delete UX across your app

### Use DeleteConfirmationTrigger when:
- You want a one-liner for delete confirmations
- You're using it in lists or tables

### Use useConfirmDialog when:
- You want to confirm actions programmatically
- You prefer Promise-based async/await patterns
- You don't want to manage dialog state manually
- You're calling confirmations from event handlers

---

## API Reference

For complete API documentation, see [Radix UI Alert Dialog](https://www.radix-ui.com/docs/primitives/components/alert-dialog).
