# SearchInput

Displays a search input with built-in debounce functionality.

## API

**Props:**
- `onTextChanged` (function, required): Callback when search text changes
- `placeholder` (string, optional): Placeholder text
- `debounceMs` (number, optional): Debounce delay in milliseconds (default: 300)
- `className` (string, optional): Additional classes

## Usage

```tsx
import { SearchInput } from "@/ui/components/search-input"

<SearchInput onTextChanged={(query) => console.log('Search:', query)} />
```