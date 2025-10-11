# ScrollArea

A customizable scroll area component built on top of Radix UI's ScrollArea primitive.

## Installation

The component is already installed and configured in the project.

## Usage

Wrap any content that needs scrolling with the `ScrollArea` component.

```tsx
import { ScrollArea } from "@/ui/components/scroll-area"

export function MyScrollableContent() {
  return (
    <ScrollArea className="h-64 w-full">
      <div className="p-4">
        {/* Your scrollable content here */}
        <p>Content that can scroll...</p>
      </div>
    </ScrollArea>
  )
}
```

## API Reference

### ScrollArea

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | - | Additional CSS classes |
| `children` | `ReactNode` | - | The content to be made scrollable |
| `...props` | `ScrollAreaPrimitive.Root` props | - | All other Radix ScrollArea root props |

### ScrollBar

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | - | Additional CSS classes |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | The orientation of the scrollbar |
| `...props` | `ScrollAreaPrimitive.ScrollAreaScrollbar` props | - | All other Radix ScrollArea scrollbar props |

## Examples

### Vertical Scrolling

```tsx
<ScrollArea className="h-48">
  <div className="space-y-4">
    {Array.from({ length: 20 }, (_, i) => (
      <div key={i} className="p-4 bg-gray-100 rounded">
        Item {i + 1}
      </div>
    ))}
  </div>
</ScrollArea>
```

### Horizontal Scrolling

```tsx
<ScrollArea className="w-full">
  <div className="flex space-x-4 p-4">
    {Array.from({ length: 20 }, (_, i) => (
      <div key={i} className="w-32 h-32 bg-blue-100 rounded flex-shrink-0 flex items-center justify-center">
        Card {i + 1}
      </div>
    ))}
  </div>
</ScrollArea>
```

### Custom Scrollbar

```tsx
<ScrollArea className="h-64">
  <ScrollBar className="w-3" />
  {/* content */}
</ScrollArea>
```

## Accessibility

The ScrollArea component is built on Radix UI primitives and includes proper ARIA attributes and keyboard navigation support.