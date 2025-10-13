# DataTable Column Features - Visual Demo Guide

## 🎯 Overview

The DataTable now supports two powerful column manipulation features:
1. **Column Resizing** - Adjust column widths by dragging
2. **Column Ordering** - Reorder columns via drag & drop

## 📋 User Listing Page Demo

The user listing page (`app/features/admin/users/page-with-datatable.tsx`) now demonstrates both features.

### Visual Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Users List Header                                          │
├─────────────────────────────────────────────────────────────┤
│  ✨ Column Features Enabled:                                │
│  🔄 Drag column headers left/right to reorder columns       │
│  ↔️ Drag column borders (right edge) to resize widths       │
│  🎛️ Use "Reorder Columns" button below for organized...    │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────┬──────────┬─────────────┬──────┬────────┬─────┐ │
│ │ Name ↕  │Username ↕│ Email ↕     │ Role │ Status │ ... │ │
│ ├─────────┼──────────┼─────────────┼──────┼────────┼─────┤ │
│ │ [👤] Jo │ johnd    │ john@ex.com │ Adm  │ Active │ View│ │
│ │ [👤] Ja │ janes    │ jane@ex.com │ Doc  │ Active │ View│ │
│ └─────────┴──────────┴─────────────┴──────┴────────┴─────┘ │
├─────────────────────────────────────────────────────────────┤
│                                 [🎛️ Reorder Columns] Button│
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Feature 1: Column Resizing

### How It Works

1. **Hover** over any column header's right edge
2. **Cursor changes** to resize cursor (↔️)
3. **Click and drag** to adjust width
4. **Release** to set new width

### Visual Indicator

```
Before Hover:
┌──────────┐
│ Name  ↕  │
└──────────┘

On Hover (right edge):
┌──────────┐
│ Name  ↕ ││  ← Resize handle becomes visible
└──────────┘
    ↔️ cursor

While Dragging:
┌──────────────┐
│ Name  ↕     ││  ← Blue resize handle
└──────────────┘
   Dragging →
```

### Column Size Configuration

Each column has been configured with:
- `size`: Default width (e.g., 200px)
- `minSize`: Minimum allowed width (e.g., 100px)
- `maxSize`: Maximum allowed width (e.g., 400px)

Example:
```tsx
createColumn<User, string>("fullName", "Name", "fullName", {
  size: 200,      // Default: 200px
  minSize: 100,   // Can't go below 100px
  maxSize: 400,   // Can't exceed 400px
})
```

## 🔧 Feature 2: Column Ordering (Drag & Drop)

### Method A: Direct Header Drag

1. **Click and hold** on any column header
2. **Drag left or right** to desired position
3. **Visual feedback**: Dragged column becomes semi-transparent
4. **Drop** to reorder

### Visual Flow

```
Initial State:
┌──────┬──────┬───────┬──────┐
│ Name │ User │ Email │ Role │
└──────┴──────┴───────┴──────┘

Dragging "Email" left:
┌──────┬───────┬──────┬──────┐
│ Name │ Email │ User │ Role │  ← Email being dragged
└──────┴───────┴──────┴──────┘
              ↑ (semi-transparent while dragging)

After Drop:
┌──────┬───────┬──────┬──────┐
│ Name │ Email │ User │ Role │  ← New order saved
└──────┴───────┴──────┴──────┘
```

## 🔧 Feature 3: Column Ordering (Reorder Dialog)

### How to Access

Click the **"Reorder Columns"** button at the bottom of the table.

### Dialog Interface

```
┌─────────────────────────────────────┐
│  Reorder Columns                 [×]│
├─────────────────────────────────────┤
│                                     │
│  ⋮⋮ Name                            │ ← Draggable
│  ⋮⋮ Username                        │
│  ⋮⋮ Email                           │
│  ⋮⋮ Role                            │
│  ⋮⋮ Status                          │
│  ⋮⋮ Phone                           │
│  ⋮⋮ Created At                      │
│                                     │
├─────────────────────────────────────┤
│  [🔄 Reset]  [Cancel]  [Apply]     │
└─────────────────────────────────────┘
```

### Actions

- **Drag items**: Click and drag any item up/down
- **Reset button**: Restore original column order
- **Cancel button**: Close without applying changes
- **Apply button**: Save new order and close

## 🎨 Visual States

### Column Header States

1. **Normal State**
   ```
   ┌──────────┐
   │ Name  ↕  │  ← Normal appearance
   └──────────┘
   ```

2. **Hover State (Sortable)**
   ```
   ┌──────────┐
   │ Name  ↕  │  ← Slight background change
   └──────────┘
   ```

3. **Being Dragged**
   ```
   ┌──────────┐
   │ Name  ↕  │  ← 50% opacity, cursor: move
   └──────────┘
   ```

4. **Resizing**
   ```
   ┌──────────┐
   │ Name  ↕ ││  ← Blue right border
   └──────────┘
      ↔️ cursor
   ```

## 📊 Example Use Cases

### Use Case 1: Focus on Email
User wants to see emails prominently:
1. Drag "Email" column next to "Name"
2. Resize "Email" column wider (300px)
3. Resize other columns narrower

Result:
```
┌──────────┬──────────────────┬────────┬──────┐
│ Name     │ Email            │ User   │ ...  │
│ (150px)  │ (300px)          │ (100px)│      │
└──────────┴──────────────────┴────────┴──────┘
```

### Use Case 2: Contact Information Focus
User managing phone contacts:
1. Move "Phone" column to front
2. Hide unnecessary columns (use column visibility)
3. Resize "Phone" to comfortable width

### Use Case 3: Timeline View
Focus on creation dates:
1. Move "Created At" to second position
2. Widen date column for full timestamp
3. Order by date (use sorting)

## 🎯 Tips & Tricks

### Resizing Tips
- **Double-click** the resize handle could auto-fit content (future feature)
- Hold **Shift** while resizing for more precise control (browser default)
- Columns remember their sizes during the session

### Ordering Tips
- Reorder frequently used columns to the left
- Keep action columns (View, Edit, Delete) on the right
- Use the dialog for complex reordering with many columns

### Performance Tips
- Column operations are optimized for tables up to 1000 rows
- For larger tables, consider pagination or virtualization
- State changes are batched to minimize re-renders

## 🔍 What the User Sees

### On Page Load
```
Initial helpful message at top:
┌─────────────────────────────────────────────────┐
│ ✨ Column Features Enabled:                      │
│ 🔄 Drag column headers left/right to reorder    │
│ ↔️ Drag column borders (right edge) to resize   │
│ 🎛️ Use "Reorder Columns" button below          │
└─────────────────────────────────────────────────┘
```

### During Interaction
- **Cursor changes** indicate draggable/resizable areas
- **Visual feedback** on drag (opacity change)
- **Smooth animations** on column reorder
- **Immediate updates** on resize

### After Changes
- New layout persists during session
- Can reset using "Reset" button in dialog
- Can manually reorder back using drag & drop

## 🚀 Future Enhancements

Potential improvements:
1. **Persist column state** to localStorage
2. **Save layouts** as named presets
3. **Auto-fit content** on double-click resize handle
4. **Keyboard shortcuts** for power users
5. **Column freeze/pin** for horizontal scrolling
6. **Mobile-friendly** touch gestures

## 📝 Code Integration

To add these features to any DataTable:

```tsx
<DataTable
  columns={columns}
  data={data}
  enableColumnResizing={true}    // ← Enable resizing
  enableColumnOrdering={true}     // ← Enable ordering
  renderTableControls={() => (    // ← Add reorder button
    <TableControls />
  )}
/>
```

That's it! The DataTable handles all the complexity internally.
