# Avatar

Displays a user or entity avatar as an image or colored initials.

## API

**Props:**
- `id` (string, required): Unique identifier for color hashing and fallback.
- `name` (string, optional): Name for initials fallback.
- `imageUrl` (string, optional): Image source URL. If provided, shows the image.
- `sizeClass` (string, optional): Tailwind classes for avatar size. Default: `w-8 h-8`.
- `textSizeClass` (string, optional): Tailwind classes for text size. Default: `text-sm`.
- `className` (string, optional): Additional classes.

**Behavior:**
- If `imageUrl` is set, displays the image.
- Otherwise, shows a colored circle with the user's initials, color based on `id` hash.
