# DataTable Component

A comprehensive, flexible data table component built with TanStack Table v8 and custom UI components. This component provides a powerful and feature-rich table solution for displaying and managing tabular data throughout the application.

## Features

✅ **Sticky Header** - Header stays visible while scrolling
✅ **Horizontal Scrolling** - Smooth horizontal scroll for wide tables
✅ **Sorting** - Ascending/descending sort with visual indicators
✅ **Column Visibility** - Show/hide columns with a dropdown UI
✅ **Built-in Pagination** - Page navigation, size controls, and page info
✅ **Custom Renderers** - Support for custom cell and header renderers
✅ **Loading & Empty States** - Built-in states for different scenarios
✅ **Type-Safe** - Full TypeScript support
✅ **Design Tokens** - Uses CSS variables from your design system
✅ **Server-Side Pagination** - Works with both client and server pagination
✅ **Responsive** - Mobile-friendly with proper scrolling

## Installation

The component is already installed in your project. It uses:
- `@tanstack/react-table` (already in package.json)
- Your existing UI components (Table, Button, Select, etc.)

## Basic Usage

```tsx
import { DataTable, createColumn } from "@/ui/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";

interface User {
  id: number;
  name: string;
  email: string;
}

const columns: ColumnDef<User, any>[] = [
  createColumn<User, string>("name", "Name", "name"),
  createColumn<User, string>("email", "Email", "email"),
];

function MyTable() {
  const users = [
    { id: 1, name: "John Doe", email: "john@example.com" },
    { id: 2, name: "Jane Smith", email: "jane@example.com" },
  ];

  return (
    <DataTable
      columns={columns}
      data={users}
    />
  );
}
```

## Column Creation Helpers

### `createColumn`
Create a standard sortable column with automatic header.

```tsx
createColumn<User, string>(
  "name",           // Column ID
  "Full Name",      // Header title
  "fullName",       // Accessor key (nested: "profile.name")
  {
    cell: ({ getValue, row }) => (
      <div className="font-bold">{getValue()}</div>
    ),
    enableSorting: true,
    enableHiding: true,
    size: 200,
  }
)
```

### `createActionsColumn`
Create an actions column (typically the last column).

```tsx
createActionsColumn<User>((user) => (
  <div className="flex gap-2">
    <Button onClick={() => edit(user)}>Edit</Button>
    <Button onClick={() => delete(user)}>Delete</Button>
  </div>
))
```

### `createCustomColumn`
Full control over column configuration.

```tsx
createCustomColumn<User>({
  id: "custom",
  header: ({ column }) => <CustomHeader column={column} />,
  cell: ({ row }) => <CustomCell row={row} />,
  enableSorting: false,
})
```

## Advanced Usage

### With Pagination

```tsx
<DataTable
  columns={columns}
  data={data}
  pagination={{
    pageIndex: 0,                    // Current page (0-based)
    pageSize: 10,                    // Items per page
    totalItems: 100,                 // Total items (for display)
    totalPages: 10,                  // Total pages
    onPageChange: (index) => {},     // Page change handler
    onPageSizeChange: (size) => {},  // Page size change handler
    pageSizeOptions: [10, 20, 50],   // Available page sizes
  }}
/>
```

### With Loading State

```tsx
<DataTable
  columns={columns}
  data={data}
  isLoading={isLoading}
/>
```

### With Empty State

```tsx
<DataTable
  columns={columns}
  data={[]}
  emptyMessage="No users found"
  emptyDescription="Try adjusting your filters"
  emptyIcon={<Users className="size-12" />}
/>
```

### With Sorting

```tsx
const [sorting, setSorting] = useState<SortingState>([]);

<DataTable
  columns={columns}
  data={data}
  sorting={{
    state: sorting,
    onSortingChange: setSorting,
    manualSorting: false,  // true for server-side sorting
  }}
/>
```

### With Column Visibility

```tsx
const [visibility, setVisibility] = useState<VisibilityState>({});

<DataTable
  columns={columns}
  data={data}
  columnVisibility={{
    state: visibility,
    onVisibilityChange: setVisibility,
  }}
/>
```

### With Custom Styling

```tsx
<DataTable
  columns={columns}
  data={data}
  className="custom-table-class"
  containerClassName="p-4"
  stickyHeader={true}
  maxHeight="500px"
/>
```

## Real-World Example with MobX

See `app/features/admin/users/page-with-datatable.tsx` for a complete example using MobX store:

```tsx
import { Observer } from "mobx-react-lite";
import { DataTable, createColumn, createActionsColumn } from "@/ui/components/data-table";

const columns = [
  createColumn<User, string>("name", "Name", "fullName", {
    cell: ({ getValue, row }) => (
      <div className="flex items-center gap-2">
        <Avatar name={getValue()} />
        {getValue()}
      </div>
    ),
  }),
  createColumn<User, string>("email", "Email", "email"),
  createColumn<User, Date>("createdAt", "Created At", "createdAt", {
    cell: ({ getValue }) => getValue().toLocaleDateString(),
  }),
  createActionsColumn<User>((user) => (
    <Button onClick={() => handleEdit(user)}>Edit</Button>
  )),
];

function UsersTable() {
  const store = useAdminUsersListStore();

  return (
    <Observer>
      {() => (
        <DataTable
          columns={columns}
          data={store.usersList || []}
          isLoading={store.userListState.isPending}
          pagination={{
            pageIndex: store.currentPage - 1,
            pageSize: store.pageSize,
            totalItems: store.usersQueryRes?.pageInfo.totalItems,
            totalPages: store.usersQueryRes?.pageInfo.totalPages,
            onPageChange: (index) => store.currentPage = index + 1,
            onPageSizeChange: (size) => store.changePageSize(size),
          }}
        />
      )}
    </Observer>
  );
}
```

## DataTable Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `columns` | `ColumnDef[]` | **required** | Column definitions |
| `data` | `TData[]` | **required** | Table data |
| `isLoading` | `boolean` | `false` | Show loading state |
| `emptyMessage` | `string` | "No results found" | Empty state message |
| `emptyDescription` | `string` | - | Empty state description |
| `emptyIcon` | `ReactNode` | - | Empty state icon |
| `emptyComponent` | `ReactNode` | - | Custom empty component |
| `pagination` | `object` | - | Pagination configuration |
| `sorting` | `object` | - | Sorting configuration |
| `columnVisibility` | `object` | - | Column visibility configuration |
| `stickyHeader` | `boolean` | `true` | Enable sticky header |
| `maxHeight` | `string` | "calc(100vh - 300px)" | Max height for scroll |
| `className` | `string` | - | Table container class |
| `containerClassName` | `string` | - | Outer container class |

## Column Definition Props

When using `createColumn`, you can pass these options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `cell` | `function` | - | Custom cell renderer |
| `enableSorting` | `boolean` | `true` | Enable sorting |
| `enableHiding` | `boolean` | `true` | Enable hiding |
| `size` | `number` | - | Column width |
| `minSize` | `number` | - | Minimum width |
| `maxSize` | `number` | - | Maximum width |

## Nested Data Access

You can access nested properties using dot notation:

```tsx
createColumn<User, string>("roleName", "Role", "role.name")
createColumn<User, string>("phone", "Phone", "contact.phone.number")
```

## Custom Cell Renderers

```tsx
// Simple badge
createColumn<User, string>("status", "Status", "status", {
  cell: ({ getValue }) => (
    <Badge variant={getValue() === "active" ? "success" : "secondary"}>
      {getValue()}
    </Badge>
  ),
})

// With row data access
createColumn<User, string>("actions", "Actions", "id", {
  cell: ({ row }) => (
    <Button onClick={() => handleClick(row)}>
      View Details
    </Button>
  ),
})
```

## Styling

The component uses CSS variables from `app/styles/variables.css`:

- `--table-header-bg` - Header background
- `--table-border-color` - Border color
- `--table-row-hover-bg` - Row hover background
- `--table-row-selected-bg` - Selected row background
- `--data-table-max-height` - Default max height
- `--dropdown-item-hover-bg` - Dropdown hover background

You can override these in your CSS to customize the appearance.

## Tips & Best Practices

1. **Column IDs**: Use descriptive, unique IDs for each column
2. **Nested Access**: Use dot notation for nested properties
3. **Custom Renderers**: Keep them simple and performant
4. **Loading States**: Always provide loading state for async data
5. **Empty States**: Provide helpful empty state messages
6. **Pagination**: Use server-side pagination for large datasets
7. **Column Visibility**: Hide less important columns by default
8. **Type Safety**: Always define your data types
9. **MobX Integration**: Wrap in `<Observer>` for reactive updates
10. **Sticky Header**: Adjust `maxHeight` based on your layout

## Performance Considerations

- Use `React.memo` for custom cell components if needed
- Implement virtualization for very large datasets (>1000 rows)
- Use server-side sorting and filtering for large datasets
- Debounce search/filter inputs

## Migration from Old Table

Replace:

```tsx
// Old
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {data.map(item => (
      <TableRow key={item.id}>
        <TableCell>{item.name}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

With:

```tsx
// New
<DataTable
  columns={[
    createColumn<Item, string>("name", "Name", "name"),
  ]}
  data={data}
/>
```

## Future Enhancements

- Row selection (checkboxes)
- Column resizing
- Column reordering
- Export to CSV/Excel
- Bulk actions
- Advanced filtering UI
- Column grouping
- Row expansion

## Support

For issues or questions, refer to:
- TanStack Table docs: https://tanstack.com/table/latest
- Your existing table components in `app/ui/components/table/`
