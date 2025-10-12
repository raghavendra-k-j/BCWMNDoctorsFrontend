# Select Component API

A customizable select dropdown component built on top of Radix UI.

## Usage

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select"

function MySelect() {
  return (
    <Select>
      <SelectTrigger>
        <SelectValue placeholder="Select an option" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="option1">Option 1</SelectItem>
        <SelectItem value="option2">Option 2</SelectItem>
        <SelectItem value="option3">Option 3</SelectItem>
      </SelectContent>
    </Select>
  )
}
```

## Components

### Select
The root component that manages the select state. Wraps all other select components.

### SelectGroup
Groups multiple select items together. Useful for organizing options into categories.

### SelectValue
Displays the selected value in the trigger. Should be placed inside SelectTrigger.

### SelectTrigger
The button that opens the select dropdown. Handles click events and keyboard navigation.

### SelectContent
The dropdown content container. Contains all the selectable items and handles positioning.

### SelectLabel
A label for grouping select items. Useful for accessibility and organization.

### SelectItem
An individual selectable item in the dropdown. Each item should have a unique value prop.

### SelectSeparator
A separator line between groups of items. Visually separates different sections in the dropdown.

### SelectScrollUpButton
Button for scrolling up in the select content when there are many items. Automatically shown when needed.

### SelectScrollDownButton
Button for scrolling down in the select content when there are many items. Automatically shown when needed.

## Advanced Usage

### With Groups and Labels

```tsx
<Select>
  <SelectTrigger>
    <SelectValue placeholder="Select a fruit" />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Fruits</SelectLabel>
      <SelectItem value="apple">Apple</SelectItem>
      <SelectItem value="banana">Banana</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Vegetables</SelectLabel>
      <SelectItem value="carrot">Carrot</SelectItem>
      <SelectItem value="broccoli">Broccoli</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>
```

### Controlled Component

```tsx
const [value, setValue] = useState("")

<Select value={value} onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>
```