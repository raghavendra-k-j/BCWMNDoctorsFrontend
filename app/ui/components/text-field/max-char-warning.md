# TextFormField Component

The `TextFormField` is a reusable form component built on top of the standard `Input` and `Field` components. It is designed to work seamlessly with MobX-based state management (`FieldState`) while providing automatic validation feedback, labeling, and input formatting.

## Features

- **Automatic Validation Feedback**: Automatically displays error messages from the provided `FieldState`.
- **Character Limit Warnings**: When `maxLength` is set, it specifically displays a warning message (`Maximum limit of X characters reached`) as soon as the limit is hit, even before the field is touched.
- **Strict Typing**: Respects the `maxLength` attribute to prevent user input beyond the allowed limit.
- **Input Formatting**: Supports `inputFormatters` to transform or restrict text during entry (e.g., `digitsOnlyFormatter`, `personNameFormatter`).
- **Standard Field Integration**: Inherits accessibility and layout features from the base `Field` system (labels, descriptions, and required marks).
- **Responsive Layout**: Works within various grid layouts using the `@container`-based responsive classes.

## Usage

### Basic Usage

```tsx
import { TextFormField } from "@/ui/components/text-field/text-form-field";

<TextFormField
    label="Pincode"
    placeholder="Enter 6-digit pincode"
    field={store.formStore.pincode}
    maxLength={6}
    required
/>
```

### With Input Formatters

```tsx
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { digitsOnlyFormatter } from "@/ui/input-formatters";

<TextFormField
    label="Age"
    placeholder="Enter age"
    field={store.formStore.age}
    maxLength={3}
    inputFormatters={[digitsOnlyFormatter()]}
    required
/>
```

### Advanced Layout

```tsx
<TextFormField
    id="input-hospital-no"
    label="Hospital Number"
    field={store.formStore.hospitalNo}
    className="@md:col-span-6 @3xl:col-span-3"
    tooltip="Unique hospital identifier"
/>
```

## Props

The component accepts all standard `HTMLInputElement` attributes (via `InputProps`), excluding `onChange` and `value` which are managed by the `field` prop.

| Prop | Type | Description |
| :--- | :--- | :--- |
| `label` | `ReactNode` | The label text or element. |
| `field` | `FieldState<string>` | The MobX field state object containing the value and validation logic. |
| `required` | `boolean` | If true, shows a required mark (`*`). |
| `maxLength` | `number` | Enforces a maximum character limit and shows a limit-reached warning. |
| `inputFormatters` | `InputFormatter[]` | Array of formatters to apply on change. |
| `description` | `ReactNode` | Optional text to display below the input. |
| `tooltip` | `ReactNode` | Optional information icon with a tooltip next to the label. |
| `className` | `string` | Additional classes for the outer `Field` container. |

## Important Notes

1.  **Strict Enforcement**: Always provide a `maxLength` if you want to block typing beyond a specific point.
2.  **Warning Visibility**: The warning message appears instantly when the character limit is reached, giving the user immediate context without needing to blur the field.
3.  **No Counter UI**: Unlike `TextareaFormField`, this component does NOT show a character counter by default, as text fields are typically used for shorter inputs where a counter would be visually noisy.
