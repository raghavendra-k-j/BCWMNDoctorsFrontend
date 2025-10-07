# Tabs

A set of layered sections of content—known as tab panels—that are displayed one at a time.

## API

**Components:**
- `Tabs`: The root container for tabs
- `TabsList`: Container for tab triggers
- `TabsTrigger`: Individual tab button
- `TabsContent`: Content panel for each tab

**Props:**
- `Tabs`: All standard `<div />` props + `defaultValue`, `value`, `onValueChange`
- `TabsList`: All standard `<div />` props
- `TabsTrigger`: All standard `<button />` props + `value` (required)
- `TabsContent`: All standard `<div />` props + `value` (required)

## Usage

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/components/tabs"

<Tabs defaultValue="account">
  <TabsList>
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account settings content</TabsContent>
  <TabsContent value="password">Password settings content</TabsContent>
</Tabs>
```