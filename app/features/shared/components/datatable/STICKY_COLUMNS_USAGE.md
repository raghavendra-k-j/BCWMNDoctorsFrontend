# Sticky Columns Usage Guide

The DataTable component now supports sticky columns at the start (left) or end (right) of the table. This is particularly useful for keeping action columns or identifier columns visible while scrolling horizontally.

## How to Use

Simply add the `sticky` property to any column definition with either `"left"` or `"right"` as the value.

### Example: Sticky Actions Column on the Right

```typescript
const columns: ColumnDef<YourDataType>[] = [
    {
        id: "id",
        headerRenderFn: () => "ID",
        cellRenderFn: (row) => row.id,
        width: { kind: "fixed", value: 80 },
    },
    {
        id: "name",
        headerRenderFn: () => "Name",
        cellRenderFn: (row) => row.name,
        width: { kind: "flex", weight: 2 },
    },
    {
        id: "email",
        headerRenderFn: () => "Email",
        cellRenderFn: (row) => row.email,
        width: { kind: "flex", weight: 2 },
    },
    {
        id: "phone",
        headerRenderFn: () => "Phone",
        cellRenderFn: (row) => row.phone,
        width: { kind: "flex", weight: 1 },
    },
    {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (row) => (
            <div className="flex gap-2">
                <Button size="sm">Edit</Button>
                <Button size="sm" variant="destructive">Delete</Button>
            </div>
        ),
        width: { kind: "fixed", value: 200 },
        sticky: "right", // 👈 Makes this column stick to the right
    },
];
```

### Example: Sticky ID Column on the Left

```typescript
const columns: ColumnDef<YourDataType>[] = [
    {
        id: "id",
        headerRenderFn: () => "ID",
        cellRenderFn: (row) => row.id,
        width: { kind: "fixed", value: 80 },
        sticky: "left", // 👈 Makes this column stick to the left
    },
    {
        id: "name",
        headerRenderFn: () => "Name",
        cellRenderFn: (row) => row.name,
        width: { kind: "flex", weight: 2 },
    },
    // ... other columns
];
```

### Multiple Sticky Columns

You can have multiple sticky columns on each side. They will stack next to each other:

```typescript
const columns: ColumnDef<YourDataType>[] = [
    {
        id: "checkbox",
        headerRenderFn: () => <Checkbox />,
        cellRenderFn: (row) => <Checkbox />,
        width: { kind: "fixed", value: 50 },
        sticky: "left", // First left sticky column
    },
    {
        id: "id",
        headerRenderFn: () => "ID",
        cellRenderFn: (row) => row.id,
        width: { kind: "fixed", value: 80 },
        sticky: "left", // Second left sticky column (stacks next to first)
    },
    // ... middle columns that scroll normally
    {
        id: "status",
        headerRenderFn: () => "Status",
        cellRenderFn: (row) => <StatusBadge status={row.status} />,
        width: { kind: "fixed", value: 120 },
        sticky: "right", // First right sticky column
    },
    {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (row) => <ActionButtons row={row} />,
        width: { kind: "fixed", value: 200 },
        sticky: "right", // Second right sticky column (stacks next to first)
    },
];
```

## Features

- **Automatic Shadow**: Sticky columns automatically get a subtle shadow to indicate they are "floating" over other columns
- **Z-Index Management**: Sticky columns are properly layered to work with the sticky header
- **Background Inheritance**: Sticky cells inherit the row's background color to maintain striping and hover effects
- **Offset Calculation**: Multiple sticky columns on the same side automatically calculate their positions

## Best Practices

1. **Use Fixed Widths**: For sticky columns, it's recommended to use fixed widths for consistent behavior
2. **Limit Sticky Columns**: Don't make too many columns sticky, as it defeats the purpose of horizontal scrolling
3. **Actions on Right**: Most commonly, action columns are made sticky on the right side
4. **Identifiers on Left**: ID or selection columns work well as sticky on the left side

## Technical Notes

- Sticky positioning uses CSS `position: sticky`
- The component calculates offsets based on column widths
- For non-fixed width columns, the minimum width (or 150px default) is used for offset calculations
- Sticky columns have a z-index of 20 (header rows have z-index of 10)
