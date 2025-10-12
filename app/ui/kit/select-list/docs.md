# Select List Wrappers

Simplified wrappers around the core `SelectList` component for easier usage with async and sync data.

## AsyncSelectList

Handles asynchronous data loading with automatic error handling.

**Props:**
- `loadOptions`: `() => Promise<T[]>` - Function that loads the options
- `selectedItem?`: `T | null` - Currently selected item (single select)
- `selectedItems?`: `T[]` - Currently selected items (multiple select)
- `onItemSelected?`: `(item: T | null) => void` - Callback for single selection
- `onItemsSelected?`: `(items: T[]) => void` - Callback for multiple selection
- `keyExtractor`: `(item: T) => string | number` - Function to extract unique key
- `itemRenderer`: `(item: T, store: any) => ReactNode` - Function to render each item
- `searchOptions?`: `{ searchKey: (item: T) => string; placeholder?: string; noResultsMessage?: string }` - Search configuration
- `trigger`: `ReactNode` - The trigger element (button)
- `multiple?`: `boolean` - Allow multiple selection (default: false)
- `scrollAreaClassName?`: `string` - Custom CSS class for scroll area

**Example:**
```tsx
<AsyncSelectList<Role>
  loadOptions={async () => {
    const response = await fetch('/api/roles');
    return response.json();
  }}
  selectedItem={currentRole}
  onItemSelected={setCurrentRole}
  keyExtractor={r => r.id}
  itemRenderer={(role, store) => (
    <SelectListItem label={role.name} item={role} store={store} />
  )}
  searchOptions={{
    searchKey: r => r.name,
    placeholder: "Search roles..."
  }}
  trigger={<Button>Select Role</Button>}
/>
```

## SyncSelectList

Handles synchronous data arrays.

**Props:**
- `options`: `T[]` - The array of options to display
- `selectedItem?`: `T | null` - Currently selected item (single select)
- `selectedItems?`: `T[]` - Currently selected items (multiple select)
- `onItemSelected?`: `(item: T | null) => void` - Callback for single selection
- `onItemsSelected?`: `(items: T[]) => void` - Callback for multiple selection
- `keyExtractor`: `(item: T) => string | number` - Function to extract unique key
- `itemRenderer`: `(item: T, store: any) => ReactNode` - Function to render each item
- `searchOptions?`: `{ searchKey: (item: T) => string; placeholder?: string; noResultsMessage?: string }` - Search configuration
- `trigger`: `ReactNode` - The trigger element (button)
- `multiple?`: `boolean` - Allow multiple selection (default: false)
- `scrollAreaClassName?`: `string` - Custom CSS class for scroll area

**Example:**
```tsx
const roles = [
  { id: 1, name: "Admin" },
  { id: 2, name: "User" }
];

<SyncSelectList<Role>
  options={roles}
  selectedItem={currentRole}
  onItemSelected={setCurrentRole}
  keyExtractor={r => r.id}
  itemRenderer={(role, store) => (
    <SelectListItem label={role.name} item={role} store={store} />
  )}
  searchOptions={{
    searchKey: r => r.name,
    placeholder: "Search roles..."
  }}
  trigger={<Button>Select Role</Button>}
/>
```
