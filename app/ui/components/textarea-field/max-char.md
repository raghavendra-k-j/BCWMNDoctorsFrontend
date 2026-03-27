# Textarea Fields

This directory contains reusable textarea field components with various features like character counting, auto-growing height, and input formatting.

## Components

### 1. `TextareaFormField`
The standard MobX-integrated textarea field. It supports all standard `textarea` attributes plus specific features for form state management.

#### Features
- 🚀 **MobX Integration** - Seamlessly connects to `FieldState<string>`
- 🔢 **Character Count** - Built-in display for character limits
- 🛠️ **Input Formatters** - Support for the application's formatting system
- ⚠️ **Error Handling** - Automatic display of validation errors

#### Usage

```tsx
import { TextareaFormField } from "@/ui/components/textarea-field"
import { lengthLimitingFormatter } from "@/ui/input-formatters"
import { REMARKS_MAX_LENGTH } from "@/domain/common/const/obshistory"

<TextareaFormField
  id="input-remarks"
  label="Remarks"
  field={store.remarksField}
  rows={3}
  maxLength={REMARKS_MAX_LENGTH}
  showCharacterCount={true}
  // use only if length limiting chracters custom else maxlength is enough
  inputFormatters={[
    lengthLimitingFormatter(REMARKS_MAX_LENGTH)
  ]}
/>
```

### 2. `AutoTextareaFormField`
A textarea that automatically expands its height based on the content entered.

### 3. `FlexTextareaFormField`
A more flexible layout version of the textarea field.

## Features Detail

### Character Count
When `showCharacterCount` is set to `true` and a `maxLength` is provided, the component will display a character counter (e.g., `120/500`) at the bottom right.

### Input Formatters
You can pass an array of `inputFormatters` to control what users can type. A common pattern is using `lengthLimitingFormatter` in tandem with the `maxLength` attribute.

```tsx
<TextareaFormField
  label="Comments"
  field={store.comments}
  maxLength={500}
  showCharacterCount={true}
  inputFormatters={[lengthLimitingFormatter(500)]}
/>
```

## Best Practices

1. **Use Constants**: Always use shared constants for `maxLength` to ensure consistency between the UI and the domain/database limits.
2. **Combine Features**: Use `maxLength` (browser-enforced), `inputFormatters` (UI-enforced), and `showCharacterCount` (User-informed) together for the best UX.
3. **Labels**: Always provide a descriptive label for accessibility.
