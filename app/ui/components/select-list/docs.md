# SelectList Component API

A unified, flexible selection component that supports both single and multi-select modes with full TypeScript generic support.

## Usage

### Single Select (Default)

```tsx
import { SelectList } from "@/ui/components/select-list"

const options = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
]

function SingleSelect() {
  const [value, setValue] = useState<string | null>(null)

  return (
    <SelectList
      options={options}
      value={value}
      onValueChange={setValue}
      placeholder="Select a fruit..."
    />
  )
}
```

### Multi Select

```tsx
import { SelectList } from "@/ui/components/select-list"

const options = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
]

function MultiSelect() {
  const [value, setValue] = useState<string[]>([])

  return (
    <SelectList
      options={options}
      value={value}
      onValueChange={setValue}
      multiple={true}
      placeholder="Select fruits..."
    />
  )
}
```

### Generic Usage with Custom Objects

```tsx
import { SelectList, type SelectListOption } from "@/ui/components/select-list"

// Define your data type
interface User {
  id: number
  name: string
  email: string
  role: string
}

// Single select with custom objects
function UserSingleSelect() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  const userOptions: SelectListOption<User>[] = [
    { label: "John Doe", value: { id: 1, name: "John Doe", email: "john@example.com", role: "Developer" } },
    { label: "Jane Smith", value: { id: 2, name: "Jane Smith", email: "jane@example.com", role: "Designer" } },
  ]

  return (
    <SelectList
      options={userOptions}
      value={selectedUser}
      onValueChange={setSelectedUser}
      getKey={(user) => user.id}
      getLabel={(user) => `${user.name} (${user.role})`}
      placeholder="Select a user..."
    />
  )
}

// Multi select with custom objects
function UserMultiSelect() {
  const [selectedUsers, setSelectedUsers] = useState<User[]>([])

  return (
    <SelectList
      options={userOptions}
      value={selectedUsers}
      onValueChange={setSelectedUsers}
      multiple={true}
      getKey={(user) => user.id}
      getLabel={(user) => user.name}
      placeholder="Select team members..."
    />
  )
}
```

### With Search Functionality

```tsx
import { SelectList } from "@/ui/components/select-list"

const options = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
  { label: "Pineapple", value: "pineapple" },
  { label: "Strawberry", value: "strawberry" },
]

function SearchableSelect() {
  const [value, setValue] = useState<string | null>(null)

  return (
    <SelectList
      options={options}
      value={value}
      onValueChange={setValue}
      searchable={true}
      searchPlaceholder="Search fruits..."
      placeholder="Select a fruit..."
    />
  )
}
```

### With Custom Search Function

```tsx
import { SelectList, type SelectListOption } from "@/ui/components/select-list"

interface User {
  id: number
  name: string
  email: string
  department: string
}

const userOptions: SelectListOption<User>[] = [
  { label: "John Doe", value: { id: 1, name: "John Doe", email: "john@company.com", department: "Engineering" } },
  { label: "Jane Smith", value: { id: 2, name: "Jane Smith", email: "jane@company.com", department: "Design" } },
  { label: "Bob Johnson", value: { id: 3, name: "Bob Johnson", email: "bob@company.com", department: "Engineering" } },
]

function CustomSearchSelect() {
  const [value, setValue] = useState<User | null>(null)

  // Custom search function that searches by name, email, or department
  const customSearch = (option: SelectListOption<User>, query: string): boolean => {
    const user = option.value
    const searchTerm = query.toLowerCase()
    return (
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm) ||
      user.department.toLowerCase().includes(searchTerm)
    )
  }

  return (
    <SelectList
      options={userOptions}
      value={value}
      onValueChange={setValue}
      searchable={true}
      searchPlaceholder="Search by name, email, or department..."
      searchFunction={customSearch}
      getKey={(user) => user.id}
      getLabel={(user) => `${user.name} (${user.department})`}
      placeholder="Select a user..."
    />
  )
}
```

## Props

### SelectListProps<T>

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `options` | `SelectListOption<T>[]` | - | Array of selectable options |
| `value` | `T \| T[] \| null` | - | Selected value(s) - single value, array for multi, or null |
| `onValueChange` | `(value: T \| T[] \| null) => void` | - | Callback when selection changes |
| `multiple` | `boolean` | `false` | Enable multi-select mode |
| `placeholder` | `string` | `"Select an option..."` | Placeholder text when no selection |
| `disabled` | `boolean` | `false` | Whether the component is disabled |
| `className` | `string` | - | Additional CSS classes |
| `getKey` | `(value: T) => string \| number` | `(value) => String(value)` | Function to extract unique key |
| `getLabel` | `(value: T) => string \| ReactNode` | `(value) => String(value)` | Function to extract display label |
| `searchable` | `boolean` | `false` | Enable search functionality |
| `searchPlaceholder` | `string` | `"Search..."` | Placeholder text for search input |
| `searchFunction` | `(option: SelectListOption<T>, query: string) => boolean` | - | Custom search function (default: case-insensitive contains) |
| `clearableSearch` | `boolean` | `true` | Show clear button (X) in search input |
| `renderSelectedItem` | `(value: T, index: number) => ReactNode` | - | Custom render for each selected item in the trigger |
| `renderSelectedItems` | `(values: T[]) => ReactNode` | - | Custom render for all selected items in multi-select mode |

### SelectListOption<T>

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string \| React.ReactNode` | - | Display content for the option |
| `value` | `T` | - | The actual value/data for the option |
| `disabled` | `boolean` | `false` | Whether this option is disabled |

## Features

- **Unified API**: Single component for both single and multi-select
- **Generic Type Support**: Works with any data type (strings, objects, enums, etc.)
- **Mode Switching**: Toggle between single and multi-select with `multiple` prop
- **Custom Key Extraction**: Provide `getKey` function for unique identification
- **Flexible Labels**: Labels can be strings or React components
- **Search Functionality**: Built-in search with customizable search logic
- **Clearable Search**: Optional clear button (X) to reset search query
- **Custom Selected Item Rendering**: Full control over how selected items are displayed
- **Checkbox/Radio UI**: Beautiful checkbox (multi) and radio (single) indicators
- **TypeScript**: Full TypeScript support with proper generics
- **Accessibility**: Keyboard navigation and proper ARIA attributes
- **Consistent Styling**: Matches the design system

## Advanced Usage

### With Enum Types

```tsx
enum Priority {
  Low = "low",
  Medium = "medium",
  High = "high",
  Urgent = "urgent"
}

const priorityOptions: SelectListOption<Priority>[] = [
  { label: "🔴 Urgent", value: Priority.Urgent },
  { label: "🟠 High", value: Priority.High },
  { label: "🟡 Medium", value: Priority.Medium },
  { label: "🟢 Low", value: Priority.Low },
]

function PrioritySelect() {
  const [priority, setPriority] = useState<Priority | null>(null)

  return (
    <SelectList
      options={priorityOptions}
      value={priority}
      onValueChange={setPriority}
      placeholder="Select priority..."
    />
  )
}
```

### With Complex Objects and Rich Display

```tsx
interface Product {
  id: string
  name: string
  price: number
  category: string
  inStock: boolean
}

const productOptions: SelectListOption<Product>[] = [
  {
    label: (
      <div className="flex justify-between items-center w-full">
        <div className="flex flex-col">
          <span className="font-medium">iPhone 15 Pro</span>
          <span className="text-xs text-muted-foreground">Electronics • In Stock</span>
        </div>
        <span className="text-green-600 font-semibold">$999</span>
      </div>
    ),
    value: { id: "1", name: "iPhone 15 Pro", price: 999, category: "Electronics", inStock: true }
  },
  // ... more products
]

function ProductSelect() {
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([])

  return (
    <SelectList
      options={productOptions}
      value={selectedProducts}
      onValueChange={setSelectedProducts}
      multiple={true}
      getKey={(product) => product.id}
      getLabel={(product) => product.name}
      placeholder="Select products..."
    />
  )
}
```

### Form Integration

```tsx
import { useForm } from "react-hook-form"

interface FormData {
  category: string
  tags: string[]
}

function ProductForm() {
  const { register, setValue, watch } = useForm<FormData>()

  const category = watch("category")
  const tags = watch("tags")

  return (
    <form>
      {/* Single select for category */}
      <SelectList
        options={categoryOptions}
        value={category}
        onValueChange={(value) => setValue("category", value)}
        placeholder="Select category..."
      />

      {/* Multi select for tags */}
      <SelectList
        options={tagOptions}
        value={tags}
        onValueChange={(value) => setValue("tags", value)}
        multiple={true}
        placeholder="Select tags..."
      />
    </form>
  )
}
```

### Custom Selected Item Rendering

```tsx
import { SelectList } from "@/ui/components/select-list"
import { Avatar } from "@/ui/components/avatar"

interface User {
  id: number
  name: string
  email: string
  avatar: string
}

const userOptions: SelectListOption<User>[] = [
  { 
    label: "John Doe", 
    value: { id: 1, name: "John Doe", email: "john@example.com", avatar: "/avatars/john.jpg" } 
  },
  // ... more users
]

function UserSelectWithCustomRender() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  return (
    <SelectList
      options={userOptions}
      value={selectedUser}
      onValueChange={setSelectedUser}
      getKey={(user) => user.id}
      getLabel={(user) => user.name}
      placeholder="Select a user..."
      // Custom render for the selected item in the trigger button
      renderSelectedItem={(user) => (
        <div className="flex items-center gap-2">
          <Avatar src={user.avatar} alt={user.name} className="h-6 w-6" />
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user.name}</span>
            <span className="text-xs text-muted-foreground">{user.email}</span>
          </div>
        </div>
      )}
    />
  )
}
```

### Custom Multi-Select Rendering

```tsx
import { SelectList } from "@/ui/components/select-list"
import { Badge } from "@/ui/components/badge"

interface Tag {
  id: string
  name: string
  color: string
}

const tagOptions: SelectListOption<Tag>[] = [
  { label: "Bug", value: { id: "1", name: "Bug", color: "red" } },
  { label: "Feature", value: { id: "2", name: "Feature", color: "blue" } },
  { label: "Enhancement", value: { id: "3", name: "Enhancement", color: "green" } },
]

function TagSelectWithCustomRender() {
  const [selectedTags, setSelectedTags] = useState<Tag[]>([])

  return (
    <SelectList
      options={tagOptions}
      value={selectedTags}
      onValueChange={setSelectedTags}
      multiple={true}
      getKey={(tag) => tag.id}
      getLabel={(tag) => tag.name}
      placeholder="Select tags..."
      // Custom render for all selected items in multi-select
      renderSelectedItems={(tags) => (
        <div className="flex flex-wrap gap-1">
          {tags.map((tag) => (
            <Badge key={tag.id} style={{ backgroundColor: tag.color }}>
              {tag.name}
            </Badge>
          ))}
          {tags.length > 0 && (
            <span className="text-xs text-muted-foreground self-center ml-1">
              ({tags.length} selected)
            </span>
          )}
        </div>
      )}
    />
  )
}
```

### Searchable with Clearable Search

```tsx
import { SelectList } from "@/ui/components/select-list"

const options = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
  { label: "Pineapple", value: "pineapple" },
  { label: "Strawberry", value: "strawberry" },
  { label: "Mango", value: "mango" },
  { label: "Grape", value: "grape" },
]

function SearchableSelectWithClear() {
  const [value, setValue] = useState<string | null>(null)

  return (
    <SelectList
      options={options}
      value={value}
      onValueChange={setValue}
      searchable={true}
      clearableSearch={true} // Enable clear button in search (default: true)
      searchPlaceholder="Search fruits..."
      placeholder="Select a fruit..."
    />
  )
}

// You can disable the clear button if needed
function SearchableSelectNoClear() {
  const [value, setValue] = useState<string | null>(null)

  return (
    <SelectList
      options={options}
      value={value}
      onValueChange={setValue}
      searchable={true}
      clearableSearch={false} // Disable clear button
      searchPlaceholder="Search fruits..."
      placeholder="Select a fruit..."
    />
  )
}
```