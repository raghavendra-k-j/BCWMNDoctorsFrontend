import { Button } from "@/ui/components/button/button"

<Button variant="default">Default</Button>
<Button variant="outline" size="sm">Outline</Button>
<Button variant="default" loading>Submit</Button>
```ton component using design tokens.
# Button

A customizable button component using design tokens.

## API

**Props:**
- `variant`: "default" | "outline" | "destructive" | "success" | "ghost" | "link"
- `size`: "default" | "sm" | "lg" | "icon" | "icon-sm" | "icon-lg"
- `loading`: boolean — Show loading spinner
- `asChild`: boolean — Render as child element

**Behavior:**
- Renders a button with style and size variants, loading state, and optional child rendering.
