# Pagination

Displays a pagination component with page navigation.

## API

**Props:**
- `totalPages` (number, required): Total number of pages
- `currentPage` (number, required): Current active page
- `onPageChange` (function, required): Callback when page changes
- `className` (string, optional): Additional classes
- `size` (string, optional): Size of buttons
- `activeButtonVariant` (string, optional): Variant for active button

## Usage

```tsx
import { EasyPagination } from "@/ui/components/pagination"

<EasyPagination
  totalPages={10}
  currentPage={1}
  onPageChange={(page) => setCurrentPage(page)}
/>
```