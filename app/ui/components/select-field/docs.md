````markdown
# SelectField Component

A fully-featured form field wrapper around the `Select` component with comprehensive customization options, MobX integration, and full TypeScript support.

## Features

- ✅ **Type-Safe** - Full TypeScript support with proper generic types
- ✅ **MobX Integration** - Works seamlessly with `InputValue<T>` for reactive state management
- ✅ **Flexible Value Handling** - Support for any value type (objects, primitives, etc.)
- ✅ **Customizable Display** - Custom renderers for options and labels
- ✅ **Clearable Mode** - Optional clear/reset functionality
- ✅ **Error Display** - Automatic error message display from field validation
- ✅ **Accessible** - Full keyboard navigation and ARIA support
- ✅ **Key Warning Free** - Properly handles React keys

## API

### SelectFieldProps<T, O, V>

Generic Type Parameters:
- `T` - The type of the field value (what's stored in `InputValue`)
- `O` - The type of options in the array (default: `{ value: string; label: string }`)
- `V` - The type of the value used in the select (default: `string`, can be `number`)

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `label` | `string` | Yes | Label text displayed above the field |
| `required` | `boolean` | No | Shows a required indicator (*) next to the label |
| `field` | `InputValue<T>` | Yes | MobX InputValue instance for state management |
| `name` | `string` | No | Name attribute for form submission |
| `id` | `string` | No | ID attribute for the select trigger |
| `options` | `O[]` | Yes | Array of options to display in dropdown |
| `placeholder` | `string` | No | Placeholder text when nothing is selected. Default: "Select an option" |
| `className` | `string` | No | Additional CSS class for field container |
| `valueGetter` | `(fieldValue: T) => V \| ""` | No | Convert field value (T) to select value (V). Required when T is not string/number |
| `valueSetter` | `(value: V) => T` | No | Convert select value (V) back to field value (T). Required when T is not string/number |
| `optionValueGetter` | `(option: O) => V` | No | Extract unique value from each option. Default: `(o) => o.value` |
| `optionLabelGetter` | `(option: O) => ReactNode` | No | Extract display label from each option. Default: `(o) => o.label` |
| `clearable` | `boolean` | No | Enable clearable mode - adds clear option at top |
| `clearableLabel` | `string` | No | Custom label for clearable option. Default: uses placeholder |
| `optionRenderer` | `(option: O) => ReactNode` | No | Custom renderer for each option (full control over rendering) |
| `disabled` | `boolean` | No | Disable the select field |

## Usage Examples

### Basic Usage - Simple String Values

```tsx
import { makeAutoObservable } from "mobx"
import { SelectField } from "@/ui/components/select-field"
import { InputValue } from "@/ui/utils/input-value"

class FormStore {
  country = new InputValue<string>("")
  
  constructor() {
    makeAutoObservable(this)
  }
}

function MyForm() {
  const store = new FormStore()
  
  return (
    <SelectField
      label="Country"
      required
      field={store.country}
      options={[
        { value: "us", label: "United States" },
        { value: "ca", label: "Canada" },
        { value: "uk", label: "United Kingdom" }
      ]}
      placeholder="Select a country"
    />
  )
}
```

### With Clearable Option

```tsx
<SelectField
  label="Priority"
  field={store.priority}
  options={[
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" }
  ]}
  placeholder="Select priority"
  clearable={true}
  clearableLabel="No priority set"
/>
```

### Complex Object Values

```tsx
interface User {
  id: number
  name: string
  email: string
  role: string
}

class FormStore {
  selectedUser = new InputValue<User | null>(null)
  
  users: User[] = [
    { id: 1, name: "John Doe", email: "john@example.com", role: "Admin" },
    { id: 2, name: "Jane Smith", email: "jane@example.com", role: "User" }
  ]
  
  constructor() {
    makeAutoObservable(this)
  }
}

function UserSelector() {
  const store = new FormStore()
  
  return (
    <SelectField
      label="Assign User"
      required
      field={store.selectedUser}
      options={store.users}
      placeholder="Select a user"
      // Convert User object to number (for select value)
      valueGetter={(user: User | null) => user?.id ?? ""}
      // Convert number back to User object
      valueSetter={(id: number) => {
        const user = store.users.find(u => u.id === Number(id))
        return user || null
      }}
      // Extract id as the option value
      optionValueGetter={(user: User) => user.id}
      // Custom renderer for rich display
      optionRenderer={(user: User) => (
        <div className="flex flex-col">
          <span className="font-medium">{user.name}</span>
          <span className="text-xs text-muted-foreground">{user.email}</span>
        </div>
      )}
      clearable={true}
    />
  )
}
```

### Using Enum Types

```tsx
class Gender {
  static readonly MALE = new Gender("male", "Male")
  static readonly FEMALE = new Gender("female", "Female")
  static readonly OTHER = new Gender("other", "Other")
  
  constructor(
    public readonly value: string,
    public readonly label: string
  ) {}
  
  static fromValue(value: string): Gender | null {
    switch (value) {
      case "male": return Gender.MALE
      case "female": return Gender.FEMALE
      case "other": return Gender.OTHER
      default: return null
    }
  }
}

class ProfileStore {
  gender = new InputValue<Gender | null>(null)
  
  constructor() {
    makeAutoObservable(this)
  }
}

function GenderSelector() {
  const store = new ProfileStore()
  
  return (
    <SelectField
      label="Gender"
      required
      field={store.gender}
      options={[Gender.MALE, Gender.FEMALE, Gender.OTHER]}
      placeholder="Select gender"
      valueGetter={(g: Gender | null) => g?.value || ""}
      valueSetter={(value: string) => Gender.fromValue(value)}
      optionValueGetter={(g: Gender) => g.value}
      optionLabelGetter={(g: Gender) => g.label}
      clearable={true}
      clearableLabel="Prefer not to say"
    />
  )
}
```

### With Custom Label Getter

```tsx
interface Department {
  id: number
  code: string
  name: string
}

<SelectField
  label="Department"
  field={store.department}
  options={departments}
  valueGetter={(d: Department | null) => d?.id ?? ""}
  valueSetter={(id: number) => {
    return departments.find(d => d.id === Number(id)) || null
  }}
  optionValueGetter={(d: Department) => d.id}
  optionLabelGetter={(d: Department) => `${d.code} - ${d.name}`}
  placeholder="Select department"
/>
```

### With Number Values

```tsx
interface Role {
  id: number
  name: string
  permissions: string[]
}

<SelectField
  label="Role"
  required
  field={store.role}
  options={roles}
  valueGetter={(r: Role | null) => r?.id ?? ""}
  valueSetter={(id: number) => {
    return roles.find(r => r.id === Number(id)) || null
  }}
  optionValueGetter={(r: Role) => r.id}
  optionLabelGetter={(r: Role) => r.name}
  placeholder="Select role"
/>
```

### With Validation

```tsx
class RegistrationStore {
  role = new InputValue<Role | null>(null)
  
  constructor() {
    this.initValidation()
    makeAutoObservable(this)
  }
  
  initValidation() {
    this.role.validator = (value: Role | null) => {
      if (!value) return "Role is required"
      if (value.permissions.length === 0) return "Role must have permissions"
      return null
    }
  }
  
  submit() {
    if (this.role.error) {
      console.log("Validation failed:", this.role.error)
      return
    }
    
    console.log("Selected role:", this.role.value)
  }
}

function RegistrationForm() {
  const store = new RegistrationStore()
  
  return (
    <form onSubmit={(e) => {
      e.preventDefault()
      store.submit()
    }}>
      <SelectField
        label="Role"
        required
        field={store.role}
        options={roles}
        valueGetter={(r: Role | null) => r?.id ?? ""}
        valueSetter={(id: number) => {
          return roles.find(r => r.id === Number(id)) || null
        }}
        optionValueGetter={(r: Role) => r.id}
        optionLabelGetter={(r: Role) => r.name}
        placeholder="Select your role"
      />
      
      <button type="submit">Register</button>
    </form>
  )
}
```

### Disabled State

```tsx
<SelectField
  label="Status"
  field={store.status}
  options={statusOptions}
  disabled={store.isSubmitting}
  placeholder="Select status"
/>
```

## Key Features Explained

### 1. Value Conversion

The component separates the concept of:
- **Field Value** (T) - What's stored in your form state
- **Select Value** (V) - What the underlying select component uses (typically string or number)

Use `valueGetter` and `valueSetter` to convert between them:

```tsx
// Field stores User object
field: InputValue<User | null>

// Select uses number (user ID)
valueGetter: (user) => user?.id ?? ""
valueSetter: (id) => users.find(u => u.id === Number(id)) || null
```

### 2. Option Customization

Three ways to customize options:

**A. Default (using value/label properties):**
```tsx
options={[{ value: "1", label: "Option 1" }]}
```

**B. Using custom getters:**
```tsx
optionValueGetter={(o) => o.id}
optionLabelGetter={(o) => o.name}
```

**C. Using custom renderer (full control):**
```tsx
optionRenderer={(o) => (
  <div>
    <strong>{o.name}</strong>
    <span>{o.description}</span>
  </div>
)}
```

### 3. Clearable Mode

When `clearable={true}`:
- Adds a clear option at the top of the list
- Clicking it sets field value to `null`
- Useful for optional fields or filters

```tsx
<SelectField
  clearable={true}
  clearableLabel="No selection" // Optional custom label
/>
```

### 4. Type Safety

The component maintains full type safety:

```tsx
// TypeScript knows the exact types
const field = new InputValue<User | null>(null)

<SelectField
  field={field}
  valueGetter={(user: User | null) => user?.id ?? ""}  // Type-safe
  valueSetter={(id: number) => /* ... */}  // Type-safe
  optionValueGetter={(user: User) => user.id}  // Type-safe
/>
```

## Common Patterns

### Loading Data Pattern

```tsx
class FormStore {
  roles: Role[] = []
  selectedRole = new InputValue<Role | null>(null)
  isLoading = true
  
  constructor() {
    this.loadRoles()
    makeAutoObservable(this)
  }
  
  async loadRoles() {
    this.isLoading = true
    try {
      this.roles = await fetchRoles()
    } finally {
      this.isLoading = false
    }
  }
}

<Observer>
  {() => store.isLoading ? (
    <Spinner />
  ) : (
    <SelectField
      field={store.selectedRole}
      options={store.roles}
      // ... other props
    />
  )}
</Observer>
```

### Dependent Selects Pattern

```tsx
class LocationStore {
  country = new InputValue<Country | null>(null)
  state = new InputValue<State | null>(null)
  
  get availableStates() {
    if (!this.country.value) return []
    return states.filter(s => s.countryId === this.country.value.id)
  }
  
  constructor() {
    makeAutoObservable(this)
    // Reset state when country changes
    reaction(
      () => this.country.value,
      () => this.state.set(null)
    )
  }
}

<SelectField field={store.country} options={countries} />
<SelectField 
  field={store.state} 
  options={store.availableStates}
  disabled={!store.country.value}
/>
```

## Migration from Old SelectField

**Old:**
```tsx
<SelectField
  options={roles}
  optionLabelGetter={(r) => r.name}
/>
```

**New (same, but with keys fixed):**
```tsx
<SelectField
  options={roles}
  optionValueGetter={(r) => r.id}  // Now properly used as key
  optionLabelGetter={(r) => r.name}
/>
```

## Best Practices

1. **Always provide `optionValueGetter`** for object options to ensure unique keys
2. **Use `clearable`** for optional fields to allow users to reset selection
3. **Provide meaningful `placeholder`** text to guide users
4. **Use `optionRenderer`** for rich option displays (avatars, descriptions, etc.)
5. **Validate in your store** using InputValue validators
6. **Use `valueGetter`/`valueSetter`** when storing complex objects

## See Also

- [TextField Component](../text-field/text-field.tsx) - Text input field
- [TextareaField Component](../textarea-field/textarea-field.tsx) - Multi-line text field
- [InputValue Utility](../../utils/input-value.ts) - MobX field management
````