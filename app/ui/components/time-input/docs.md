# TimeSelector Component

A reusable time input component that uses the native HTML time picker with custom styling and time change handling.

## Usage

```tsx
import { TimeSelector } from "@/ui/components/time-selector"

<TimeSelector
  value="14:30"
  onTimeChange={(time) => {
    if (time) {
      console.log(`Selected time: ${time.hours}:${time.minutes}`);
    }
  }}
  placeholder="Select time"
/>
```

## API

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onTimeChange` | `(time: { hours: number; minutes: number } \| null) => void` | - | Callback fired when the time changes. Returns null if cleared. |
| `value` | `string` | - | The current time value in "HH:MM" format. |
| `className` | `string` | - | Additional CSS classes to apply. |
| `placeholder` | `string` | - | Placeholder text when no time is selected. |
| `disabled` | `boolean` | `false` | Whether the input is disabled. |
| `required` | `boolean` | `false` | Whether the input is required. |

### Additional Props

All other standard HTML input props are supported except `onChange` (use `onTimeChange` instead).

## Features

- Uses native HTML time input for consistent browser behavior
- Custom styling that matches the design system
- Automatic time parsing and formatting
- Event propagation handling for better UX in complex forms