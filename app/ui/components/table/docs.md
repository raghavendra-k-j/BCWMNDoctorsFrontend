# Table Component

A comprehensive table component built on top of shadcn/ui with additional features for better UX.

## Components

### Basic Components
- `Table` - The main table wrapper with responsive overflow
- `TableHeader` - Table header section
- `TableBody` - Table body section
- `TableFooter` - Table footer section
- `TableRow` - Individual table row with hover effects
- `TableHead` - Table header cell
- `TableCell` - Table data cell
- `TableCaption` - Table caption

### Enhanced Components
- `TableLoading` - Loading state row with spinner
- `TableEmpty` - Empty state row with customizable message

## Usage

### Basic Table
```tsx
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/ui/components/table"

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>John Doe</TableCell>
      <TableCell>john@example.com</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### With Loading State
```tsx
<TableBody>
  {isLoading ? (
    <TableLoading colSpan={2} />
  ) : data.length === 0 ? (
    <TableEmpty colSpan={2}>No users found</TableEmpty>
  ) : (
    data.map((user) => (
      <TableRow key={user.id}>
        <TableCell>{user.name}</TableCell>
        <TableCell>{user.email}</TableCell>
      </TableRow>
    ))
  )}
</TableBody>
```

## Features

- **Responsive**: Automatically scrolls horizontally on small screens
- **Accessible**: Proper semantic HTML and ARIA support
- **Customizable**: Extensive className support for styling
- **Loading States**: Built-in loading spinner component
- **Empty States**: Customizable empty state messages
- **Hover Effects**: Subtle hover states for better interactivity