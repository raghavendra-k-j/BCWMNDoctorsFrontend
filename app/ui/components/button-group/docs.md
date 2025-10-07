# Button Group

A container that groups related buttons together with consistent styling.

## API

### ButtonGroup

- `orientation`: `"horizontal"` | `"vertical"` - Layout orientation (default: `"horizontal"`)

### ButtonGroupSeparator

- `orientation`: `"horizontal"` | `"vertical"` - Separator orientation (default: `"vertical"`)

### ButtonGroupText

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