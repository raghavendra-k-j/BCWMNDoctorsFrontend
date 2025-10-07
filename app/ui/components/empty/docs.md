# Empty

Displays an empty state with optional media, title, description, and content.

## API

### Empty

The main container component for empty states.

**Props:**
- `className` (string, optional): Additional CSS classes

### EmptyHeader

Wraps the media, title, and description components.

**Props:**
- `className` (string, optional): Additional CSS classes

### EmptyMedia

Displays media content like icons or images.

**Props:**
- `variant` ("default" | "icon", optional): Visual variant - "default" for general media, "icon" for icon-specific styling
- `className` (string, optional): Additional CSS classes

### EmptyTitle

Displays the main title text.

**Props:**
- `className` (string, optional): Additional CSS classes

### EmptyDescription

Displays descriptive text.

**Props:**
- `className` (string, optional): Additional CSS classes

### EmptyContent

Contains action elements like buttons or forms.

**Props:**
- `className` (string, optional): Additional CSS classes

## Usage

```tsx
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/ui/components/empty"

<Empty>
  <EmptyHeader>
    <EmptyMedia variant="icon">
      <Icon />
    </EmptyMedia>
    <EmptyTitle>No data</EmptyTitle>
    <EmptyDescription>No data found</EmptyDescription>
  </EmptyHeader>
  <EmptyContent>
    <Button>Add data</Button>
  </EmptyContent>
</Empty>
```