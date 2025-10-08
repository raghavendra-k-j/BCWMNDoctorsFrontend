# Label

Renders an accessible label associated with controls.

## API

**Props:**
- `htmlFor` (string, optional): The id of the form control that the label is labeling
- `className` (string, optional): Additional classes
- All other standard `<label />` props

## Usage

```tsx
import { Label } from "@/ui/components/label"

<Label htmlFor="email">Your email address</Label>
```