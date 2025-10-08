# Combobox

Autocomplete input and command palette with a list of suggestions.

## API

**Props:**
- `options` (ComboboxOption[], required): Array of options with value and label
- `value` (string, optional): Selected value
- `onValueChange` (function, optional): Callback when value changes
- `placeholder` (string, optional, default: "Select framework..."): Placeholder text when no value selected
- `searchPlaceholder` (string, optional, default: "Search framework..."): Placeholder for search input
- `emptyMessage` (string, optional, default: "No framework found."): Message when no items found
- `className` (string, optional): Additional classes
- `disabled` (boolean, optional): Whether the combobox is disabled
- `width` (string, optional, default: "w-[200px]"): Width class for the combobox

**Types:**
- `ComboboxOption`: { value: string, label: string }

## Usage

```tsx
import { Combobox } from "@/ui/components/combobox"

const options = [
  { value: "next.js", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt.js", label: "Nuxt.js" },
]

<Combobox
  options={options}
  value={value}
  onValueChange={setValue}
  placeholder="Select framework..."
/>
```