# Checkbox

A control that allows the user to toggle between checked and not checked.

## API

**Props:**
- `checked` (boolean, optional): Whether the checkbox is checked
- `defaultChecked` (boolean, optional): Default checked state
- `onCheckedChange` (function, optional): Callback when checked state changes
- `disabled` (boolean, optional): Whether the checkbox is disabled
- `required` (boolean, optional): Whether the checkbox is required
- `name` (string, optional): Name attribute
- `value` (string, optional): Value attribute
- `id` (string, optional): ID attribute
- `className` (string, optional): Additional classes
- All other standard checkbox props

## Usage

```tsx
import { Checkbox } from "@/ui/components/checkbox"

<Checkbox />
```