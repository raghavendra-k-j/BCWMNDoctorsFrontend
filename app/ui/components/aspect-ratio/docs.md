# Aspect Ratio

Displays content within a desired ratio.

## API

**Props:**
- All standard `<AspectRatioPrimitive.Root />` props
- `ratio` (number, required): The aspect ratio (e.g., 16 / 9)
- `className` (string, optional): Additional classes

## Usage

```tsx
import { AspectRatio } from "@/ui/components/aspect-ratio"

<AspectRatio ratio={16 / 9}>
  <img src="..." alt="Image" className="rounded-md object-cover" />
</AspectRatio>
```