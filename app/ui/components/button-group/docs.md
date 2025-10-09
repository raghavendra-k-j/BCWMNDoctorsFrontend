# Button Group

A container that groups related buttons together with consistent styling.

## API

### ButtonGroup

Extends standard `<div />` props.

- `orientation`: `"horizontal"` | `"vertical"` - Layout orientation (default: `"horizontal"`)

### ButtonGroupSeparator

Extends standard `<Separator />` props.

- `orientation`: `"horizontal"` | `"vertical"` - Separator orientation (default: `"vertical"`)

### ButtonGroupText

Extends standard `<div />` props.

- `asChild`: `boolean` - Render as child element (default: false)

## Usage

```tsx
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/ui/components/button-group"
import { Button } from "@/ui/components/button"

<ButtonGroup>
  <Button>Button 1</Button>
  <Button>Button 2</Button>
</ButtonGroup>
```