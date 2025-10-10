# Breadcrumb Component

- `Breadcrumb`: Extends standard `<nav />` props.
- `BreadcrumbList`: Extends standard `<ol />` props.
- `BreadcrumbItem`: Extends standard `<li />` props.
- `BreadcrumbLink`: Extends standard `<a />` props. Has `asChild`: boolean
- `BreadcrumbPage`: Extends standard `<span />` props.
- `BreadcrumbSeparator`: Extends standard `<li />` props. Accepts `children` for custom separator.
- `BreadcrumbEllipsis`: Extends standard `<span />` props.

## Usage

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/ui/components/breadcrumb"

<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/">Home</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbLink href="/components">Components</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```