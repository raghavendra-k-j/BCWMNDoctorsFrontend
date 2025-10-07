# Calendar View - Quick Reference

## Component Structure

```
CalendarView (Main)
  └─ LoadedView
       ├─ Header Row
       │   ├─ Time Icon Corner (80px fixed)
       │   └─ Practitioner Headers (scroll-x)
       └─ Content Row
           ├─ Time Column (80px, scroll-y hidden)
           └─ Practitioner Grid (scroll-x, scroll-y)
               └─ PractitionerRow (220px × 64px each)
                   └─ TimeSlotBlock (dynamic width)
```

## Key Dimensions

| Element | Size | Notes |
|---------|------|-------|
| Time Column | 80px width | Fixed, always visible |
| Practitioner Column | 220px width | Per practitioner |
| Header Height | 60px | Fixed |
| Row Height | 64px | Per practitioner |
| End Gutter | 60px | Right padding |

## Color Palette

### Available Slots
- Base: `bg-white border-gray-200`
- Hover: `bg-green-50/30 border-green-400`
- Cursor: `pointer`

### Reserved Slots
- Base: `bg-blue-50 border-blue-200`
- Hover: `bg-blue-100 border-blue-400`
- Cursor: `pointer`

### Unavailable Slots
- Base: `bg-amber-50 border-amber-200`
- Hover: `bg-amber-100 border-amber-300`
- Cursor: `not-allowed`

## Hover Interactions

### Available
- Border: gray-200 → green-400
- Background: white → green-50/30
- Scale: 1.0 → 1.02
- Shadow: none → md
- Content: Empty → "Available" or + icon

### Reserved
- Border: blue-200 → blue-400
- Background: blue-50 → blue-100
- Scale: 1.0 → 1.02
- Shadow: none → lg
- Content: Name → Name + "Click to view"

### Unavailable
- Border: amber-200 → amber-300
- Background: amber-50 → amber-100
- No scale
- No additional content

## Scroll Synchronization

### Horizontal (Header ↔ Content)
```typescript
contentScrollRef → headerScrollRef.scrollLeft
```

### Vertical (Time ↔ Content)
```typescript
contentScrollRef → timeColumnScrollRef.scrollTop
```

## Content Display Rules

| Slot Width | Available | Reserved | Unavailable |
|-----------|-----------|----------|-------------|
| < 30px | Empty | Empty | Empty |
| 30-60px | + icon (hover) | Person icon | X icon |
| 60-100px | "Available" | Name | Reason |
| > 100px | "Available" | Name + hint | Reason |

## Accessibility

- **Keyboard**: Tab navigation on available slots
- **ARIA**: Descriptive labels for all states
- **Roles**: `button` for interactive slots
- **Focus**: Visible focus indicators

## Performance

- Scroll: `passive: true` for 60fps
- Transforms: GPU-accelerated
- Transitions: 200ms
- Cleanup: All event listeners removed

## Fixed Bugs

1. ✅ Time labels no longer hidden
2. ✅ No sticky positioning issues
3. ✅ Proper color scheme for medical context
4. ✅ Clear hover feedback
5. ✅ Synchronized scrolling
6. ✅ Accessibility compliance

## Usage Example

```tsx
<CalendarView
  dataState={() => store.dataState}
  loadingRenderer={() => <Spinner />}
  errorRenderer={(error) => <ErrorDisplay error={error} />}
  emptyRenderer={() => <EmptyState />}
  onSlotClicked={({ slot, practitioner }) => {
    console.log('Clicked:', slot, practitioner);
  }}
/>
```

## Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Testing Commands

```bash
# Run component
npm run dev

# Check types
npm run type-check

# Lint
npm run lint
```
