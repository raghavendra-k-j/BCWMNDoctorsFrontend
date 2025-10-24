# Skeleton

A loading placeholder component that displays an animated skeleton while content is loading.

## Usage

```tsx
import { Skeleton } from "@/ui/components/skeleton";

<Skeleton className="h-4 w-32" />
<Skeleton className="h-10 w-full rounded-lg" />
```

## API

### SkeletonProps

Extends `React.HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| className | `string` | - | Additional CSS classes for customizing size, shape, and appearance. The component applies default `animate-pulse`, `rounded-md`, and `bg-neutral-200` styles. |

## Notes

- Use `className` to set dimensions (e.g., `h-4 w-32`) and other styles.
- The skeleton animates with a pulse effect and has a neutral background by default.
- Can be combined with layout components for complex loading states.