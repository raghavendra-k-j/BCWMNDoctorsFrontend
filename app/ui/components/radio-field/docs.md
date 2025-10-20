# RadioField Component

A reusable radio field component with label, required indicator, for use within a RadioGroup.

## Usage

```tsx
import { RadioGroup } from "@/ui/components/radio/radio-group"
import { RadioField } from "@/ui/components/radio-field"

<RadioGroup value={selectedValue} onValueChange={setSelectedValue}>
    <RadioField value="option1" label="Option 1" />
    <RadioField value="option2" label="Option 2" />
</RadioGroup>
```