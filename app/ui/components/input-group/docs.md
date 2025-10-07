# Input Group

Display additional information or actions alongside inputs or textareas.

## API

**InputGroup:**
- `className` (string, optional): Additional classes

**InputGroupAddon:**
- `align` ("inline-start" | "inline-end" | "block-start" | "block-end", optional): Position of the addon
- `className` (string, optional): Additional classes

**InputGroupButton:**
- `size` ("xs" | "icon-xs" | "sm" | "icon-sm", optional): Button size
- `variant` (Button variants, optional): Button variant
- `className` (string, optional): Additional classes

**InputGroupInput:**
- All Input props
- `className` (string, optional): Additional classes

**InputGroupTextarea:**
- All Textarea props
- `className` (string, optional): Additional classes

**InputGroupText:**
- `className` (string, optional): Additional classes

## Usage

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
  InputGroupText,
} from "@/ui/components/input-group"

<InputGroup>
  <InputGroupInput placeholder="Search..." />
  <InputGroupAddon>
    <SearchIcon />
  </InputGroupAddon>
</InputGroup>
```