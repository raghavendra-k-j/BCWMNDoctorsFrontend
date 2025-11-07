# Input Formatters

A Flutter-like input formatting system for React that provides scalable, composable text input formatting capabilities.

## Features

- 🎯 **Flutter-inspired API** - Familiar interface for Flutter developers
- 🔌 **Composable** - Chain multiple formatters together
- 🎨 **Type-safe** - Full TypeScript support
- 📦 **Built-in formatters** - Common use cases covered out of the box
- 🔧 **Extensible** - Easy to create custom formatters
- ⚡ **Performance-focused** - Efficient cursor position handling
- 🎭 **React Hook Form compatible** - Works seamlessly with form validation
- 🪶 **Lightweight** - Function-based, no unnecessary classes

## Installation

The input formatters are already integrated into the `Input` and `Textarea` components.

## Basic Usage

### With Input Component

```tsx
import { Input } from "@/ui/components/input/input"
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters"

function MyForm() {
  return (
    <Input
      placeholder="Enter digits only"
      inputFormatters={[
        digitsOnlyFormatter(),
        lengthLimitingFormatter(10)
      ]}
    />
  )
}
```

### With React Hook Form

```tsx
import { TextFormField } from "@/ui/components/text-field/text-form-field"
import { phoneNumberFormatter } from "@/ui/input-formatters"
import { useForm } from "react-hook-form"

function PhoneForm() {
  const { control } = useForm()
  
  return (
    <TextFormField
      control={control}
      name="phone"
      label="Phone Number"
      placeholder="(123) 456-7890"
      inputFormatters={[phoneNumberFormatter()]}
    />
  )
}
```

## Built-in Formatters

### Base Formatters

#### filteringFormatter
Filters input based on a regex pattern.

```tsx
// Custom pattern
<Input inputFormatters={[filteringFormatter(/^[A-Z0-9]*$/)]} />
```

#### digitsOnlyFormatter
Only allows digits.

```tsx
<Input inputFormatters={[digitsOnlyFormatter()]} />
```

#### lettersOnlyFormatter
Only allows letters.

```tsx
<Input inputFormatters={[lettersOnlyFormatter()]} />
```

#### alphanumericFormatter
Only allows alphanumeric characters.

```tsx
<Input inputFormatters={[alphanumericFormatter()]} />
```

#### lengthLimitingFormatter
Limits the input length.

```tsx
<Input inputFormatters={[lengthLimitingFormatter(100)]} />
```

#### upperCaseFormatter / lowerCaseFormatter
Converts input to uppercase or lowercase.

```tsx
<Input inputFormatters={[upperCaseFormatter()]} />
<Input inputFormatters={[lowerCaseFormatter()]} />
```

#### replaceFormatter
Replaces patterns in the input.

```tsx
// Remove spaces
<Input inputFormatters={[replaceFormatter(/\s/g, "")]} />

// Replace underscores with hyphens
<Input inputFormatters={[replaceFormatter(/_/g, "-")]} />
```

#### trimFormatter
Removes leading and trailing whitespace.

```tsx
<Input inputFormatters={[trimFormatter()]} />
```

### Specialized Formatters

#### phoneNumberFormatter
Formats phone numbers to (123) 456-7890 format.

```tsx
<Input 
  placeholder="Phone Number"
  inputFormatters={[phoneNumberFormatter()]} 
/>
```

#### creditCardFormatter
Formats credit card numbers with spaces (1234 5678 9012 3456).

```tsx
<Input 
  placeholder="Credit Card"
  inputFormatters={[creditCardFormatter()]} 
/>
```

#### currencyFormatter
Formats currency with commas and decimals.

```tsx
<Input 
  placeholder="Amount"
  inputFormatters={[
    currencyFormatter({
      symbol: "$",
      decimalPlaces: 2,
      allowNegative: false
    })
  ]} 
/>
```

#### dateFormatter
Formats dates in various formats.

```tsx
// MM/DD/YYYY
<Input inputFormatters={[dateFormatter("MM/DD/YYYY")]} />

// DD/MM/YYYY
<Input inputFormatters={[dateFormatter("DD/MM/YYYY")]} />

// YYYY-MM-DD
<Input inputFormatters={[dateFormatter("YYYY-MM-DD")]} />
```

## Combining Formatters

Formatters are applied in sequence, allowing you to compose complex behaviors:

```tsx
<Input
  inputFormatters={[
    digitsOnlyFormatter(),              // Only allow digits
    lengthLimitingFormatter(16),        // Max 16 digits
    creditCardFormatter()               // Format with spaces
  ]}
/>
```

## Creating Custom Formatters

### Simple Custom Formatter

```tsx
import { customFormatter, type TextEditingValue } from "@/ui/input-formatters"

const noSpacesFormatter = customFormatter(
  (oldValue: TextEditingValue, newValue: TextEditingValue) => ({
    ...newValue,
    text: newValue.text.replace(/\s/g, "")
  })
)

<Input inputFormatters={[noSpacesFormatter]} />
```

### Advanced Custom Formatter

```tsx
import type { InputFormatter, TextEditingValue } from "@/ui/input-formatters"

function ssnFormatter(): InputFormatter {
  return (oldValue: TextEditingValue, newValue: TextEditingValue): TextEditingValue => {
    // Remove non-digits
    const digits = newValue.text.replace(/\D/g, "")
    
    // Limit to 9 digits
    const limited = digits.substring(0, 9)
    
    // Format as XXX-XX-XXXX
    let formatted = limited
    if (limited.length > 5) {
      formatted = `${limited.substring(0, 3)}-${limited.substring(3, 5)}-${limited.substring(5)}`
    } else if (limited.length > 3) {
      formatted = `${limited.substring(0, 3)}-${limited.substring(3)}`
    }
    
    return {
      text: formatted,
      selectionStart: formatted.length,
      selectionEnd: formatted.length
    }
  }
}

<Input inputFormatters={[ssnFormatter()]} />
```

## Common Patterns

### US Zip Code

```tsx
<Input 
  placeholder="12345"
  inputFormatters={[
    digitsOnlyFormatter(),
    lengthLimitingFormatter(5)
  ]}
/>
```

### Username (alphanumeric, lowercase, max 20)

```tsx
<Input 
  placeholder="username"
  inputFormatters={[
    lowerCaseFormatter(),
    alphanumericFormatter(),
    lengthLimitingFormatter(20)
  ]}
/>
```

### Discount Code (uppercase, alphanumeric)

```tsx
<Input 
  placeholder="SAVE20"
  inputFormatters={[
    upperCaseFormatter(),
    alphanumericFormatter(),
    lengthLimitingFormatter(10)
  ]}
/>
```

### Price Input

```tsx
<Input 
  placeholder="0.00"
  inputFormatters={[
    currencyFormatter({ 
      symbol: "$", 
      decimalPlaces: 2 
    })
  ]}
/>
```

## API Reference

### InputFormatter Type

```typescript
type InputFormatter = (
  oldValue: TextEditingValue,
  newValue: TextEditingValue
) => TextEditingValue
```

### TextEditingValue

```typescript
interface TextEditingValue {
  text: string
  selectionStart: number
  selectionEnd: number
}
```

## Tips

1. **Order matters**: Formatters are applied sequentially. Place filtering before formatting.
2. **Cursor position**: Built-in formatters handle cursor position automatically.
3. **Performance**: Formatters are optimized to only run when text changes.
4. **React Hook Form**: The `onChange` event is properly dispatched for form libraries.
5. **Validation**: Formatters format input; use validation libraries for business rules.

## TypeScript Support

All formatters are fully typed with TypeScript for excellent IDE support and type safety.

```typescript
import type { 
  InputFormatter, 
  TextEditingValue,
  FormatOptions 
} from "@/ui/input-formatters"
```
