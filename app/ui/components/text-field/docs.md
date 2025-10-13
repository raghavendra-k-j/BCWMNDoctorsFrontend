# TextField Component

A reusable text input field component with label, required indicator, and error handling.

## Usage

```tsx
import { TextField } from "@/ui/components/text-field"

<TextField
  label="First Name"
  required
  value={firstName}
  onChange={setFirstName}
  placeholder="Enter your first name"
  errors={errors.firstName}
/>
```