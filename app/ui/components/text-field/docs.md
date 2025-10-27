# TextField Component

A reusable text input field component with label, required indicator, error handling, and optional description.

## Usage

```tsx
import { TextField } from "@/ui/components/text-field"

<TextField
  label="First Name"
  required
  field={firstNameField}
  placeholder="Enter your first name"
  description="This will be used to personalize your account"
/>

// Or with JSX content
<TextField
  label="Email"
  field={emailField}
  description={
    <>
      We'll use this to send you updates. Check your{" "}
      <a href="/spam" className="underline">spam folder</a> if you don't see it.
    </>
  }
/>
```