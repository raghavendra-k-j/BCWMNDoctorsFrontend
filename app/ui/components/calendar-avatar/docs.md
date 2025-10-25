# CalendarAvatar

Displays a calendar avatar showing the date and month in a rounded rectangular format.

## API

**Props:**
- `date` (Date, required): The date to display.
- `sizeClass` (string, optional): Tailwind classes for avatar size. Default: `w-8 h-8`.
- `textSizeClass` (string, optional): Tailwind classes for text size. Default: `text-sm`.
- `className` (string, optional): Additional classes.

**Behavior:**
- Shows the day number on top and the abbreviated month below.
- Color is based on a hash of the date string for consistency.