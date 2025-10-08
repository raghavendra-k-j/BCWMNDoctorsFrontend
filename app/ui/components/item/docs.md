# Item

A versatile component that you can use to display any content.

## API

**Props:**
- `variant` (string, optional): "default", "outline", or "muted" - defaults to "default"
- `size` (string, optional): "default" or "sm" - defaults to "default"
- `asChild` (boolean, optional): Whether to render as a child component - defaults to false
- `className` (string, optional): Additional classes

## Usage

```tsx
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemHeader,
  ItemMedia,
  ItemTitle,
} from "@/ui/components/item"

<Item>
  <ItemHeader>Item Header</ItemHeader>
  <ItemMedia />
  <ItemContent>
    <ItemTitle>Item</ItemTitle>
    <ItemDescription>Item</ItemDescription>
  </ItemContent>
  <ItemActions />
  <ItemFooter>Item Footer</ItemFooter>
</Item>
```