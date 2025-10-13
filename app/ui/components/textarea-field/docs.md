# TextAreaField Component

A reusable textarea field component with label, required indicator, and error handling.

## Usage

```tsx
import { TextAreaField } from "@/ui/components/textarea-field"

<TextAreaField
  label="Description"
  required
  value={description}
  onChange={setDescription}
  placeholder="Enter a description"
  errors={errors.description}
/>
```