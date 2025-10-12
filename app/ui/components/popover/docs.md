# Popover

A component for displaying popover content.

## API
- `open`: Control popover visibility
- `onOpenChange`: Callback for open state

## Usage

### Basic Popover

```tsx
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover"

function MyComponent() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button>Open Popover</button>
      </PopoverTrigger>
      <PopoverContent>
        <p>This is the popover content.</p>
      </PopoverContent>
    </Popover>
  )
}
```

### Action Popover

```tsx
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover"

function MyComponent() {
  return (
    <ActionPopover trigger={<button>Actions</button>}>
      <ActionPopoverItem
        label="Edit"
        onClick={() => console.log('Edit action')}
      />
      <ActionPopoverItem
        label="Delete"
        variant="destructive"
        onClick={() => console.log('Delete action')}
      />
    </ActionPopover>
  )
}
```

### ActionPopoverItem Variants

The `ActionPopoverItem` component supports the following variants:

- `default`: Standard styling (default)
- `destructive`: Red text styling for destructive actions

```tsx
<ActionPopoverItem label="Save" variant="default" />
<ActionPopoverItem label="Delete" variant="destructive" />
```
