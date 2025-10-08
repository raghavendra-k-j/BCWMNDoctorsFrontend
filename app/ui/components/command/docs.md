# Command

Fast, composable, unstyled command menu for React.

## API

**Components:**
- `Command`: The root command component
- `CommandDialog`: Command menu in a dialog
- `CommandInput`: Input field for the command menu
- `CommandList`: List container for command items
- `CommandEmpty`: Displayed when no results found
- `CommandGroup`: Groups command items
- `CommandItem`: Individual command item
- `CommandSeparator`: Separator between groups
- `CommandShortcut`: Keyboard shortcut display

**Props:**
- All components accept standard props and `className` (string, optional)

## Usage

```tsx
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/ui/components/command"

<Command>
  <CommandInput placeholder="Type a command or search..." />
  <CommandList>
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
      <CommandItem>Search Emoji</CommandItem>
      <CommandItem>Calculator</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Settings">
      <CommandItem>Profile</CommandItem>
      <CommandItem>Billing</CommandItem>
      <CommandItem>Settings</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
```