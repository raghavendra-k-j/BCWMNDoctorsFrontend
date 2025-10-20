# TimeField Component

A reusable time input field component with label, required indicator, and error handling.

## Usage

```tsx
import { TimeField } from "@/ui/components/time-field"

<TimeField
  label="Appointment Time"
  required
  field={appointmentTimeField}
  placeholder="Select appointment time"
/>
```

You can also use a dynamic label:

```tsx
<TimeField
  label={<>Start Time {startDate && `(${formatDate(startDate)})`}</>}
  field={startTimeField}
/>
```