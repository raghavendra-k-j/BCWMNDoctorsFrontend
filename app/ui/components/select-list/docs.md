# SelectList Component

A flexible select list component with search functionality. Supports both synchronous and asynchronous data loading.

## API

### SelectListProps<T>

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `dataSource` | `SelectListDataSource<T>` | Yes | Data source configuration - either sync or async. |
| `selectedOptionKeys` | `Set<SelectListItemKey>` | Yes | The initial set of selected keys. |
| `onOptionsConfirmed` | `(keys: Set<SelectListItemKey>) => void` | Yes | Callback function called when the user confirms their selection. |
| `multiple` | `boolean` | Yes | Whether multiple options can be selected. |
| `keyExtractor` | `(value: T) => SelectListItemKey` | Yes | Function to extract a unique key from each option. |
| `itemRenderer` | `(value: T, store: SelectListStore<T>) => ReactNode` | Yes | Function to render each option item. |
| `searchOptions` | `SearchOptions<T>` | No | Optional configuration for search functionality. |
| `trigger` | `ReactNode` | Yes | The element that triggers the popover. |
| `scrollAreaClassName` | `string` | No | Additional CSS class for the scroll area. |
| `heading` | `ReactNode` | No | Optional heading displayed at the top of the popover. |
| `nullableOption` | `NullableOption` | No | Optional nullable option to allow clearing selection (e.g., "All", "None"). |

### NullableOption

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `label` | `string` | Yes | Display label for the nullable option (e.g., "All", "None", "Clear Selection"). |
| `key` | `SelectListItemKey` | Yes | Unique key for the nullable option. Should not conflict with data keys. |

### SelectListDataSource<T>

**Sync Mode:**
```typescript
{
  type: "sync";
  options: T[];
}
```

**Async Mode:**
```typescript
{
  type: "async";
  loadOptions: () => Promise<T[]>;
  errorRenderer?: (error: Error, retry: () => void) => ReactNode;
}
```

### SearchOptions<T>

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `placeholder` | `string` | No | Placeholder text for the search input. |
| `searchFunction` | `(options: T[], query: string) => T[]` | No | Custom function to filter options. |
| `searchKey` | `(option: T) => string` | No | Function to get the searchable string from an option. |
| `noResultsMessage` | `string` | No | Message when no results are found. |

## Usage Examples

### Sync Mode - Multi Select

```tsx
const countries = [
  { id: "us", name: "United States" },
  { id: "ca", name: "Canada" },
];

const selectedCountries = new Set<string>(["us"]);

<SelectList<Country>
  dataSource={{ type: "sync", options: countries }}
  selectedOptionKeys={selectedCountries}
  onOptionsConfirmed={(keys) => {
    selectedCountries.clear();
    keys.forEach((key) => selectedCountries.add(key as string));
  }}
  multiple={true}
  keyExtractor={(country) => country.id}
  itemRenderer={(country, store) => (
    <SelectListItem
      label={country.name}
      item={country}
      store={store}
    />
  )}
  searchOptions={{
    placeholder: "Search countries...",
    searchKey: (country) => country.name
  }}
  trigger={<Button>Select Countries</Button>}
/>
```

### Async Mode

```tsx
const loadUsers = async (): Promise<User[]> => {
  const response = await fetch('/api/users');
  return response.json();
};

const selectedUsers = new Set<number>([1]);

<SelectList<User>
  dataSource={{
    type: "async",
    loadOptions: loadUsers
  }}
  selectedOptionKeys={selectedUsers}
  onOptionsConfirmed={(keys) => {
    selectedUsers.clear();
    keys.forEach((key) => selectedUsers.add(key as number));
  }}
  multiple={true}
  keyExtractor={(user) => user.id}
  itemRenderer={(user, store) => (
    <SelectListItem
      label={`${user.name} (${user.role})`}
      item={user}
      store={store}
    />
  )}
  searchOptions={{
    placeholder: "Search users...",
    searchKey: (user) => `${user.name} ${user.email} ${user.role}`
  }}
  trigger={<Button>Load Users</Button>}
/>
```

### Nullable Option - Single Select with Clear Option

```tsx
const roles = [
  { id: 1, name: "Admin" },
  { id: 2, name: "User" },
];

const selectedRole = new Set<number>([1]);

<SelectList<Role>
  dataSource={{ type: "sync", options: roles }}
  selectedOptionKeys={selectedRole}
  onOptionsConfirmed={(keys) => {
    const keyArray = Array.from(keys);
    if (keyArray.length === 0 || keyArray[0] === "null-role") {
      // Handle null/clear selection
      console.log("No role selected");
    } else {
      const role = roles.find(r => r.id === keyArray[0]);
      console.log("Selected role:", role);
    }
  }}
  multiple={false}
  keyExtractor={(role) => role.id}
  itemRenderer={(role, store) => (
    <SelectListItem
      label={role.name}
      item={role}
      store={store}
    />
  )}
  heading="Select Role"
  nullableOption={{
    label: "All Roles",
    key: "null-role"
  }}
  trigger={<Button>Select Role</Button>}
/>
```

## Features

### Nullable Option

The `nullableOption` prop allows users to clear their selection or select a "none"/"all" option. When provided:
- The nullable option appears at the top of the scrollable list (inside the scroll area)
- It's only visible when no search query is active
- Selecting it clears all other selections
- For single-select mode, selecting it immediately confirms and closes the popover
- The nullable option key should be unique and not conflict with actual data keys

This is especially useful for:
- Filter dropdowns where "All" means no filter applied
- Optional selections where users need to clear their choice
- Reverting to a default "no selection" state
```
