# Tooltip Component

Provides tooltip functionality using Radix UI primitives. Includes both granular components and a simplified `TooltipView` for easy usage.

## Usage

### Using individual components

```tsx
import { Tooltip, TooltipTrigger, TooltipContent } from "@/ui/components/tooltip"

<Tooltip>
  <TooltipTrigger asChild>
    <button>Hover me</button>
  </TooltipTrigger>
  <TooltipContent>
    This is a tooltip
  </TooltipContent>
</Tooltip>
```

### Using the simplified TooltipView

```tsx
import { TooltipView } from "@/ui/components/tooltip"

<TooltipView
  trigger={<button>Hover me</button>}
  content="This is a tooltip"
/>
```

## Props

### TooltipProvider
- `delayDuration`: Delay before showing tooltip (default: 0)

### Tooltip
- All props from `TooltipPrimitive.Root`

### TooltipTrigger
- All props from `TooltipPrimitive.Trigger`

### TooltipContent
- `className`: Additional CSS classes
- `sideOffset`: Offset from trigger (default: 0)
- All other props from `TooltipPrimitive.Content`

### TooltipView
- `trigger`: React node for the trigger element
- `content`: React node for the tooltip content
- `contentProps`: Props for the TooltipContent
- All other props from `TooltipPrimitive.Root`