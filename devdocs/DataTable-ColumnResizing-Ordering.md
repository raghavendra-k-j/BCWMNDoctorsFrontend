# DataTable Column Resizing and Ordering Features

This document describes the column resizing and ordering features added to the DataTable component.

## Features Overview

### 1. Column Resizing
Users can resize column widths by dragging the right edge of column headers.

### 2. Column Ordering
Users can reorder columns in two ways:
- **Drag & Drop Headers**: Drag column headers left or right to reorder
- **Reorder Dialog**: Use the "Reorder Columns" button for organized reordering

## Implementation Guide

### Basic Setup

#### 1. Enable Features in DataTable

```tsx
<DataTable
  columns={columns}
  data={data}
  enableColumnResizing={true}
  enableColumnOrdering={true}
  // ... other props
/>
```

#### 2. Define Column Sizes

Use the `createColumn` helper with size options:

```tsx
const columns: ColumnDef<User, any>[] = [
  createColumn<User, string>("name", "Name", "fullName", {
    size: 200,        // Default width
    minSize: 100,     // Minimum width
    maxSize: 400,     // Maximum width
    cell: ({ getValue }) => getValue(),
  }),
  createColumn<User, string>("email", "Email", "email", {
    size: 220,
    minSize: 150,
    maxSize: 400,
  }),
  // ... more columns
];
```

#### 3. Add Column Ordering UI

To provide a user-friendly reordering interface, wrap your DataTable with controls:

```tsx
import { DataTable, DataTableColumnOrder, useDataTable } from "@/ui/components/data-table";

function MyTableComponent() {
  return (
    <>
      <DataTable
        columns={columns}
        data={data}
        enableColumnResizing={true}
        enableColumnOrdering={true}
      />
      
      <TableControls />
    </>
  );
}

// Separate component to access table context
function TableControls() {
  const { table } = useDataTable();
  return <DataTableColumnOrder table={table} />;
}
```

## API Reference

### DataTable Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `enableColumnResizing` | `boolean` | `false` | Enable column width resizing |
| `enableColumnOrdering` | `boolean` | `false` | Enable drag-and-drop column reordering |
| `columnOrder` | `object` | - | Controlled column order state |
| `columnOrder.state` | `string[]` | - | Array of column IDs in order |
| `columnOrder.onColumnOrderChange` | `(order: string[]) => void` | - | Callback when order changes |

### createColumn Options

```typescript
createColumn<TData, TValue>(
  id: string,
  header: string,
  accessorKey: string,
  options?: {
    cell?: (info) => React.ReactNode;
    enableSorting?: boolean;
    enableHiding?: boolean;
    enableResizing?: boolean;  // Default: true
    size?: number;              // Default: 150
    minSize?: number;           // Default: 50
    maxSize?: number;           // Default: 500
  }
)
```

### createActionsColumn Options

```typescript
createActionsColumn<TData>(
  cell: (row: TData) => React.ReactNode,
  id?: string,
  options?: {
    size?: number;      // Default: 100
    minSize?: number;   // Default: 50
    maxSize?: number;   // Default: 200
  }
)
```

## Complete Example

Here's a complete example from the Users list page:

```tsx
import { DataTable, createColumn, createActionsColumn, DataTableColumnOrder, useDataTable } from "@/ui/components/data-table";
import { Observer, observer } from "mobx-react-lite";

interface User {
  id: number;
  fullName: string;
  username: string;
  email: string;
  role: { name: string };
  status: { label: string };
  phone?: { number: string } | null;
  createdAt: Date;
}

// Define columns with custom sizes
const columns: ColumnDef<User, any>[] = [
  createColumn<User, string>("fullName", "Name", "fullName", {
    size: 200,
    minSize: 100,
    maxSize: 400,
    cell: ({ getValue, row }) => (
      <div className="flex items-center gap-2">
        <Avatar id={row.id.toString()} name={getValue()} />
        {getValue()}
      </div>
    ),
  }),
  createColumn<User, string>("username", "Username", "username", {
    size: 150,
    minSize: 100,
    maxSize: 300,
  }),
  createColumn<User, string>("email", "Email", "email", {
    size: 220,
    minSize: 150,
    maxSize: 400,
  }),
  createColumn<User, string>("role", "Role", "role.name", {
    size: 120,
    minSize: 80,
    maxSize: 200,
  }),
  createColumn<User, string>("status", "Status", "status.label", {
    size: 100,
    minSize: 80,
    maxSize: 150,
  }),
  createActionsColumn<User>(
    (user) => <Button variant="ghost" size="sm">View</Button>,
    "actions",
    { size: 100, minSize: 80, maxSize: 150 }
  ),
];

function UsersTable() {
  const store = useAdminUsersListStore();

  return (
    <div className="flex-1 overflow-hidden p-4 flex flex-col">
      <Observer>
        {() => {
          const data = store.userListState.value?.items || [];
          const isLoading = store.userListState.isPending;

          return (
            <DataTableWithControls
              data={data}
              isLoading={isLoading}
            />
          );
        }}
      </Observer>
    </div>
  );
}

function DataTableWithControls({ data, isLoading }: Props) {
  return (
    <>
      {/* Instructions */}
      <div className="mb-3 p-3 bg-surface-hover border border-default rounded-md">
        <div className="text-sm font-medium mb-1">✨ Column Features:</div>
        <ul className="text-xs text-tertiary space-y-1 ml-4">
          <li>🔄 Drag column headers to reorder</li>
          <li>↔️ Drag column borders to resize</li>
          <li>🎛️ Use "Reorder Columns" button for organized reordering</li>
        </ul>
      </div>

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        enableColumnResizing={true}
        enableColumnOrdering={true}
      />

      <div className="mt-3 flex items-center justify-end">
        <TableControls />
      </div>
    </>
  );
}

function TableControls() {
  const { table } = useDataTable();
  return <DataTableColumnOrder table={table} />;
}
```

## User Experience

### Column Resizing
1. Hover over the right edge of any column header
2. The cursor changes to a resize cursor (↔️)
3. Click and drag to adjust the width
4. The column respects min/max size constraints

### Column Ordering (Drag & Drop)
1. Click and hold on any column header
2. Drag left or right to the desired position
3. Drop to reorder the column
4. Visual feedback shows the dragged column with reduced opacity

### Column Ordering (Dialog)
1. Click the "Reorder Columns" button
2. A drawer opens showing all columns
3. Drag and drop columns in the list to reorder
4. Click "Apply" to save the new order
5. Click "Reset" to restore default order
6. Click "Cancel" to discard changes

## Controlled State

For advanced use cases, you can control the column order state:

```tsx
function MyComponent() {
  const [columnOrder, setColumnOrder] = useState<string[]>([]);

  return (
    <DataTable
      columns={columns}
      data={data}
      enableColumnResizing={true}
      enableColumnOrdering={true}
      columnOrder={{
        state: columnOrder,
        onColumnOrderChange: setColumnOrder,
      }}
    />
  );
}
```

## Persisting State

To persist column order across sessions:

```tsx
import { useEffect, useState } from "react";

function MyComponent() {
  const [columnOrder, setColumnOrder] = useState<string[]>(() => {
    // Load from localStorage on mount
    const saved = localStorage.getItem("myTable-columnOrder");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    // Save to localStorage when order changes
    if (columnOrder.length > 0) {
      localStorage.setItem("myTable-columnOrder", JSON.stringify(columnOrder));
    }
  }, [columnOrder]);

  return (
    <DataTable
      columns={columns}
      data={data}
      enableColumnResizing={true}
      enableColumnOrdering={true}
      columnOrder={{
        state: columnOrder,
        onColumnOrderChange: setColumnOrder,
      }}
    />
  );
}
```

## Browser Compatibility

- **Column Resizing**: Works in all modern browsers
- **Drag & Drop**: Requires browsers with HTML5 drag and drop API support
  - Chrome, Firefox, Safari, Edge (all recent versions)
  - Mobile browsers may have limited drag and drop support

## Performance Considerations

- Column resizing uses `onChange` mode for immediate visual feedback
- Column ordering is optimized to minimize re-renders
- Large tables (>1000 rows) should use virtualization for best performance

## Styling

The resize handle is styled with:
- Invisible by default (`opacity-0`)
- Visible on hover (`hover:opacity-100`)
- Primary color when actively resizing
- 1px width for precise control

Customize in your CSS:
```css
.resize-handle {
  @apply absolute right-0 top-0 h-full w-1 cursor-col-resize;
  @apply bg-border opacity-0 hover:opacity-100 hover:bg-primary;
}
```

## Troubleshooting

### Columns don't resize
- Ensure `enableColumnResizing={true}` is set
- Check that columns have `enableResizing: true` (default)
- Verify size, minSize, maxSize are properly set

### Drag and drop doesn't work
- Ensure `enableColumnOrdering={true}` is set
- Check browser console for JavaScript errors
- Verify columns have unique `id` properties

### Column order resets on data change
- Use controlled state with `columnOrder` prop
- Persist state to localStorage or store
- Initialize default order matching your data structure
