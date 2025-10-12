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
```
