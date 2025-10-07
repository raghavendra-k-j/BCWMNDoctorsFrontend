

## Manual Component Installation

1. Copy the component file (e.g., `input.tsx`) to your project, such as `app/ui/components/input/input.tsx`.
2. Import the `cn` utility if needed:
   ```ts
   import { cn } from "@/ui/utils/cn"
   ```
3. Reference design tokens in:
   - [`app/styles/variables.css`](../../app/styles/variables.css)
   - [`app/styles/globals.css`](../../app/styles/globals.css)
   - [`app/styles/colors.css`](../../app/styles/colors.css)
4. Update import paths to match your project structure.
