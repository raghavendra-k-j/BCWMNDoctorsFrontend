# Calendar Sticky Header Removal - Implementation Notes

## Problem
The previous implementation used `sticky` positioning for the timeline header, which can cause:
- Performance issues on some browsers
- Layout complexity with z-index stacking
- Potential scrolling inconsistencies
- Browser compatibility issues

## Solution
Replaced sticky positioning with a **fixed header layout with synchronized scrolling**.

## Architecture Changes

### Before (Sticky Approach)
```
┌─────────────────────────────────────┐
│ Profile Column  │ Scrollable Area   │
│                 │ ┌─────────────┐   │
│ Header          │ │Sticky Header│   │
│                 │ └─────────────┘   │
│ Profiles        │ Timeline Content  │
└─────────────────────────────────────┘
```

### After (Fixed Header Approach)
```
┌─────────────────────────────────────┐
│ Fixed Header Row                    │
│ ┌─────────────┬─────────────────┐   │
│ │ Profile Lbl │ Timeline Header │   │ <- Fixed, header scrolls
│ └─────────────┴─────────────────┘   │
├─────────────────────────────────────┤
│ Content Row                         │
│ ┌─────────────┬─────────────────┐   │
│ │ Profiles    │ Timeline Slots  │   │ <- Main scroll
│ └─────────────┴─────────────────┘   │
└─────────────────────────────────────┘
```

## Key Implementation Details

### 1. Separate Header and Content Containers
- Header row is completely separate from content
- Both header and content have their own scroll containers
- Layout uses flexbox with `flex-col` for vertical stacking

### 2. Synchronized Scrolling
```tsx
useEffect(() => {
  const contentEl = scrollRef.current;
  const headerEl = headerScrollRef.current;
  
  if (!contentEl || !headerEl) return;

  const handleContentScroll = () => {
    headerEl.scrollLeft = contentEl.scrollLeft;
  };

  contentEl.addEventListener('scroll', handleContentScroll, { passive: true });
  
  return () => {
    contentEl.removeEventListener('scroll', handleContentScroll);
  };
}, []);
```

**Key Points:**
- Content scroll drives the header scroll
- Uses `passive: true` for better performance
- Properly cleans up event listeners
- Header scrollbar is hidden but functionality remains

### 3. Hidden Scrollbar Utility
Added CSS utility class `scrollbar-hide` in `globals.css`:

```css
.scrollbar-hide {
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;  /* Chrome, Safari, Opera */
}
```

This hides the scrollbar on the header while maintaining scroll functionality.

### 4. Layout Structure

**Header Row:**
- Fixed at top with `shrink-0`
- Split into profile label (left) and timeline header (right)
- Timeline header scrolls horizontally but scrollbar is hidden

**Content Row:**
- Split into profiles (left) and timeline slots (right)
- Timeline slots scroll horizontally
- Scroll position syncs with header

## Benefits

### 1. **Better Performance**
- No sticky positioning recalculations
- Simpler render tree
- Hardware acceleration friendly

### 2. **Predictable Behavior**
- No z-index conflicts
- Consistent across all browsers
- Easier to debug and maintain

### 3. **Clean Separation**
- Header and content are logically separated
- Each section has clear responsibilities
- Easier to extend or modify

### 4. **Cross-browser Compatibility**
- Works consistently across all modern browsers
- No sticky positioning quirks
- Standard scrolling behavior

## Code Changes Summary

### Modified Files:
1. **`calender-view.tsx`**
   - Refactored `LoadedView` component
   - Added header scroll ref
   - Implemented scroll synchronization
   - Restructured layout to fixed header + content

2. **`globals.css`**
   - Added `.scrollbar-hide` utility class
   - Supports all major browsers (Chrome, Firefox, Safari, Edge)

## Testing Considerations

1. **Horizontal Scrolling**: Verify both content and header scroll together
2. **Performance**: Test with 20+ practitioners (large dataset)
3. **Initial Scroll Position**: Ensure initial scroll to first slot works
4. **Browser Testing**: Chrome, Firefox, Safari, Edge
5. **Responsive Behavior**: Test on different viewport sizes

## Future Enhancements

1. **Bidirectional Sync** (optional): Allow header scroll to drive content
2. **Smooth Scrolling**: Add scroll animation options
3. **Virtual Scrolling**: For very large datasets
4. **Touch Gestures**: Enhanced mobile scrolling support

## Performance Notes

- Event listener uses `passive: true` for 60fps scrolling
- No layout thrashing - only updates scrollLeft property
- Minimal re-renders - scroll sync happens outside React
- Cleanup prevents memory leaks
