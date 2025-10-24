# CheckField Component

A reusable checkbox field component with label, required indicator, and error handling.

## Usage

```tsx
import { CheckField } from "@/ui/components/check-field"

// Using field (recommended for forms)
<CheckField
  label="Agree to terms"
  required
  field={agreeField}
/>

// Using value and onChange
<CheckField
  label="Agree to terms"
  value={agree}
  onChange={setAgree}
/>
```