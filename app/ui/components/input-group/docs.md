# Input Group

A flexible input component that supports addons, buttons, and text elements positioned around inputs and textareas.

## API

### InputGroup

Container component that groups input elements with addons and buttons.

- Extends standard `<div />` props
- `className` (string, optional): Additional CSS classes

### InputGroupAddon

Displays additional content or icons alongside the input.

- Extends standard `<div />` props
- `align` ("inline-start" | "inline-end" | "block-start" | "block-end", default: "inline-start"): Position relative to input
- `className` (string, optional): Additional CSS classes

### InputGroupButton

Button component integrated within the input group.

- Extends Button props (excluding `size`)
- `size` ("xs" | "sm" | "icon-xs" | "icon-sm", default: "xs"): Button size variant
- `variant` (Button variants, default: "ghost"): Button style variant
- `className` (string, optional): Additional CSS classes

### InputGroupInput

Input component styled for use within input groups.

- Extends standard `<input />` props
- `className` (string, optional): Additional CSS classes

### InputGroupTextarea

Textarea component styled for use within input groups.

- Extends standard `<textarea />` props
- `className` (string, optional): Additional CSS classes

### InputGroupText

Displays text content within the input group.

- Extends standard `<span />` props
- `className` (string, optional): Additional CSS classes

## Usage Examples

### Basic Input with Addon

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/ui/components/input-group"

<InputGroup>
  <InputGroupAddon>
    <SearchIcon />
  </InputGroupAddon>
  <InputGroupInput placeholder="Search..." />
</InputGroup>
```

### Input with Button

```tsx
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/components/input-group"

<InputGroup>
  <InputGroupInput placeholder="Enter email" />
  <InputGroupButton>Subscribe</InputGroupButton>
</InputGroup>
```

### Textarea with Addon

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/ui/components/input-group"

<InputGroup>
  <InputGroupTextarea placeholder="Enter your message..." />
  <InputGroupAddon align="block-end">
    <CharacterCount />
  </InputGroupAddon>
</InputGroup>
```

### Complex Input Group

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/ui/components/input-group"

<InputGroup>
  <InputGroupText>https://</InputGroupText>
  <InputGroupInput placeholder="example.com" />
  <InputGroupButton size="icon-xs">
    <CopyIcon />
  </InputGroupButton>
</InputGroup>
```