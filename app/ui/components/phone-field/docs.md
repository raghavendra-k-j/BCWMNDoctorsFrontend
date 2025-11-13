# PhoneField & PhoneFormField

Phone number input components with built-in country code support. Available in two variants:
- `PhoneField` - MobX-based component for use with `InputValue`
- `PhoneFormField` - React Hook Form-compatible component

## Features

- **E.164 Format Storage**: Stores phone numbers in international E.164 format (e.g., `+919876543210`)
- **Country Code Display**: Shows country code prefix in the input group
- **Digit-Only Input**: Automatically filters out non-digit characters
- **Accessible**: Proper labeling and error handling

---

## PhoneField (MobX)

For use with MobX stores and `InputValue` fields.

### Props

```typescript
interface PhoneFieldProps extends Omit<InputProps, 'onChange' | 'value' | 'type'> {
  label: string                    // Field label text
  required?: boolean              // Whether the field is required
  field: InputValue<any>          // MobX InputValue field
  name?: string                   // Input element name
  id?: string                     // Input element ID
  placeholder?: string            // Placeholder text (default: "Enter phone number")
  description?: React.ReactNode   // Help text below the field
  countryCode?: string            // Country code prefix (default: "+91")
}
```

### Usage

```tsx
import { PhoneField } from "@/ui/components/phone-field"

function ContactForm() {
  const phoneField = new InputValue("+919876543210")

  return (
    <PhoneField
      label="Phone Number"
      field={phoneField}
      placeholder="9876543210"
      required
    />
  )
}
```

### With Description

```tsx
<PhoneField
  label="Mobile Number"
  field={phoneField}
  placeholder="9876543210"
  description="Enter your 10-digit mobile number"
  required
/>
```

### Custom Country Code

```tsx
<PhoneField
  label="US Phone Number"
  field={phoneField}
  countryCode="+1"
  placeholder="5551234567"
/>
```

---

## PhoneFormField (React Hook Form)

For use with React Hook Form's Controller.

### Props

```typescript
interface PhoneFormFieldProps<T extends FieldValues> extends Omit<InputProps, 'onChange' | 'value' | 'type'> {
  label: string                    // Field label text
  required?: boolean              // Whether the field is required
  control: Control<T>             // React Hook Form control
  name: Path<T>                   // Field name/path
  id?: string                     // Input element ID
  placeholder?: string            // Placeholder text (default: "Enter phone number")
  description?: React.ReactNode   // Help text below the field
  countryCode?: string            // Country code prefix (default: "+91")
  rules?: RegisterOptions<T>      // React Hook Form validation rules
}
```

### Usage

```tsx
import { useForm } from "react-hook-form"
import { PhoneFormField } from "@/ui/components/phone-field"

function ContactForm() {
  const { control } = useForm({
    defaultValues: {
      phone: "+919876543210" // E.164 format
    }
  })

  return (
    <PhoneFormField
      label="Phone Number"
      name="phone"
      control={control}
      placeholder="9876543210"
      required
    />
  )
}
```

### With Validation

```tsx
import { useForm } from "react-hook-form"
import { PhoneFormField } from "@/ui/components/phone-field"

function ContactForm() {
  const { control } = useForm({
    defaultValues: {
      phone: ""
    }
  })

  return (
    <form>
      <PhoneFormField
        label="Phone Number"
        name="phone"
        control={control}
        placeholder="9876543210"
        description="Enter your 10-digit mobile number"
        rules={{
          required: "Phone number is required",
          pattern: {
            value: /^\+91\d{10}$/,
            message: "Please enter a valid 10-digit phone number"
          }
        }}
        required
      />
    </form>
  )
}
```

---

## Value Format

- **Display**: Shows only the phone number digits (e.g., `9876543210`)
- **Storage**: Stores in E.164 format with country code (e.g., `+919876543210`)

## Accessibility

- Proper `label` association with the input
- Required field indicator (`*`)
- Error messages displayed below the field
- Screen reader friendly

## Dependencies

- MobX (`mobx`, `mobx-react-lite`) - for PhoneField
- React Hook Form (`react-hook-form`) - for PhoneFormField
- UI components: `Field`, `InputGroup`