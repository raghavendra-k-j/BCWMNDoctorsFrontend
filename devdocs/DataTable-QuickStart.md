# DataTable Quick Start Guide

## 1. Simple Table (5 minutes)

```tsx
import { DataTable, createColumn } from "@/ui/components/data-table";

const columns = [
  createColumn<User, string>("name", "Name", "name"),
  createColumn<User, string>("email", "Email", "email"),
];

<DataTable columns={columns} data={users} />
```

## 2. Add Custom Cell Renderer (2 minutes)

```tsx
createColumn<User, string>("status", "Status", "status", {
  cell: ({ getValue }) => (
    <Badge>{getValue()}</Badge>
  ),
})
```

## 3. Add Pagination (3 minutes)

```tsx
<DataTable
  columns={columns}
  data={data}
  pagination={{
    pageIndex: currentPage - 1,
    pageSize: pageSize,
    totalItems: totalItems,
    totalPages: totalPages,
    onPageChange: (index) => setCurrentPage(index + 1),
    onPageSizeChange: (size) => setPageSize(size),
  }}
/>
```

## 4. Add Actions Column (2 minutes)

```tsx
import { createActionsColumn } from "@/ui/components/data-table";

const columns = [
  // ... other columns
  createActionsColumn<User>((user) => (
    <Button onClick={() => handleEdit(user)}>Edit</Button>
  )),
];
```

## 5. Add Loading & Empty States (1 minute)

```tsx
<DataTable
  columns={columns}
  data={data}
  isLoading={isLoading}
  emptyMessage="No data found"
/>
```

## Complete MobX Example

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
  createColumn<User, string>("role", "Role", "role.name"),
  createColumn<User, Date>("createdAt", "Created At", "createdAt", {
    cell: ({ getValue }) => getValue().toLocaleDateString(),
  }),
  createActionsColumn<User>((user) => (
    <Button onClick={() => router.navigate(`/users/${user.id}`)}>
      View
    </Button>
  )),
];

function UsersTable() {
  const store = useUsersStore();

  return (
    <Observer>
      {() => (
        <DataTable
          columns={columns}
          data={store.users || []}
          isLoading={store.isLoading}
          emptyMessage="No users found"
          pagination={{
            pageIndex: store.currentPage - 1,
            pageSize: store.pageSize,
            totalItems: store.totalItems,
            totalPages: store.totalPages,
            onPageChange: (index) => store.setPage(index + 1),
            onPageSizeChange: (size) => store.setPageSize(size),
          }}
        />
      )}
    </Observer>
  );
}
```

## Common Patterns

### Avatar + Text
```tsx
createColumn<User, string>("name", "Name", "fullName", {
  cell: ({ getValue, row }) => (
    <div className="flex items-center gap-2">
      <Avatar name={getValue()} />
      {getValue()}
    </div>
  ),
})
```

### Badge/Status
```tsx
createColumn<User, string>("status", "Status", "status", {
  cell: ({ getValue }) => (
    <Badge variant={getValue() === "active" ? "success" : "secondary"}>
      {getValue()}
    </Badge>
  ),
})
```

### Date Formatting
```tsx
createColumn<User, Date>("createdAt", "Created At", "createdAt", {
  cell: ({ getValue }) => getValue().toLocaleDateString(),
})
```

### Optional/Nullable Fields
```tsx
createColumn<User, string | undefined>("phone", "Phone", "phone", {
  cell: ({ getValue }) => getValue() || "-",
})
```

### Nested Data
```tsx
createColumn<User, string>("roleName", "Role", "role.name")
createColumn<User, string>("phone", "Phone", "contact.phone.number")
```

## Tips

✅ Always wrap with `<Observer>` when using MobX
✅ Use type annotations for better IntelliSense
✅ Provide empty state messages
✅ Keep cell renderers simple
✅ Use server-side pagination for large datasets
✅ Hide less important columns by default

## Next Steps

See full documentation in `devdocs/DataTable.md`
