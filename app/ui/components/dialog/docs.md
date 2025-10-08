# Dialog

A window overlaid on either the primary window or another dialog window, rendering the content underneath inert.

## API

**Components:**
- `Dialog`: The root dialog component
- `DialogTrigger`: Triggers the dialog to open
- `DialogContent`: The content of the dialog
- `DialogHeader`: Header section of the dialog
- `DialogFooter`: Footer section of the dialog
- `DialogTitle`: Title of the dialog
- `DialogDescription`: Description of the dialog
- `DialogClose`: Closes the dialog

**Props:**
- All components accept standard props and `className` (string, optional)
- `DialogContent` accepts `showCloseButton` (boolean, optional, default: true)

## Usage

```tsx
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/ui/components/dialog"

<Dialog>
  <DialogTrigger>Open Dialog</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>Dialog description</DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>
```