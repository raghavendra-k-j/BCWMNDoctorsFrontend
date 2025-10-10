# Badge

Displays a badge or a component that looks like a badge.

## Props

- `variant`: "default" | "secondary" | "destructive" | "success" | "warning" | "outline" - The visual style of the badge.
- `asChild`: boolean - If true, renders as a Slot for composition with other components.
- Inherits all standard HTML span element props.

## Usage

```tsx
import { Badge } from "@/ui/components/badge"

<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="success">Success</Badge>
<Badge variant="warning">Warning</Badge>
<Badge variant="outline">Outline</Badge>
```