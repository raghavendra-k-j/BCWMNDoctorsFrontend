# Meeting Stream Area - Responsive Layout Implementation

## Overview
Enhanced the meeting streaming area with flexible, context-aware layouts that adapt based on the number of participants and meeting state.

## Key Features

### 1. Simple 2-User Mode
When exactly 2 participants are in the meeting (and no screen sharing or pinning is active):
- **Remote participant**: Displayed full-screen for optimal viewing
- **Self video**: Shown in a draggable mini-player at the bottom-right
- **No complexity**: Pin/unpin buttons hidden in this mode for a cleaner UX
- **Draggable**: User can reposition their own video anywhere on the screen

### 2. Complex Multi-User Mode
When there are more than 2 participants OR screen sharing/pinning is active:
- Uses the existing flexible grid/spotlight layout
- Maintains all advanced features (pinning, screen sharing, etc.)
- Automatically switches from simple mode when conditions change

### 3. Draggable Mini Player
Built with `react-draggable` library:
- **Initial position**: Bottom-right corner with padding
- **Responsive**: Recalculates position on window resize
- **Bounded**: Stays within parent container
- **Visual feedback**: Drag handle indicator at the top
- **Smooth transitions**: Enhanced hover effects

## Implementation Details

### Layout Logic
```typescript
const hasScreenShare = isScreenSharing || activeShareUserId !== null;
const hasPin = pinnedUserId !== null;
const isSimple2UserMode = meetingUsers.length === 2 && !hasScreenShare && !hasPin;
```

### Component Structure
```
MeetingStreamArea
├── Simple2UserLayout (2 users, no sharing/pinning)
│   ├── Remote User (full screen)
│   └── DraggableMiniPlayer (self video)
├── SpotlightLayout (with sharing/pinning)
│   ├── Spotlight content
│   └── Participant strip
└── GridLayout (3+ users, no sharing/pinning)
    └── Grid of all participants
```

### New Components

#### Simple2UserLayout
- Separates self from remote user
- Renders remote user full-screen
- Renders self in draggable mini player
- Fallbacks to grid layout if users not found

#### DraggableMiniPlayer
- Uses GSAP Draggable for professional drag experience
- **Corner Snapping**: Automatically snaps to nearest corner (top-left, top-right, bottom-left, bottom-right)
- **Smart Positioning**: Calculates closest corner using Euclidean distance
- **Smooth Animation**: 0.3s ease-out animation to snap position
- **Inertia**: Smooth momentum-based movement during drag
- **Edge Resistance**: Natural feel when dragging near boundaries
- **Responsive Sizing**: Adapts size based on screen width
- **Swap View Button**: Toggle button to swap main/mini views
  - Icon: `ArrowLeftRight` (lucide-react)
  - Position: Bottom-right of mini player
  - Functionality: Switches which video is full-screen vs mini
  - Use case: Doctor checking their own appearance or presentation
- Responsive to window resizing with bounds update
- Touch and mouse support built-in
- Includes visual feedback (ring glow) when dragging
- Drag handle indicator at top (hidden on mobile)

### MeetingUserVideo Enhancements
Added new props:
- `hidePin?: boolean` - Hides pin button when true (used in simple mode)
- `isMiniPlayer?: boolean` - Adjusts avatar size for mini player

## User Experience Benefits

1. **Simplified 1-on-1 Calls**: No unnecessary UI complexity for simple 2-person meetings
2. **Flexibility**: User can position their own video where it's least intrusive
3. **Automatic Adaptation**: Seamlessly switches between simple and complex layouts
4. **Consistent**: Preserves all existing functionality for multi-user scenarios
5. **Intuitive**: Drag handle provides clear affordance for dragging

## Technical Notes

### Dependencies
- **GSAP (GreenSock Animation Platform)**: Professional animation library
  - `gsap`: Core animation engine
  - `gsap/Draggable`: Draggable plugin for advanced drag interactions
- React 19 compatible
- No additional type definitions required

### Performance
- GSAP's hardware-accelerated transforms for smooth dragging
- Efficient snap calculations only on drag end
- Inertia provides natural physics-based movement
- Automatic cleanup on component unmount
- Optimized for 60fps animations

### Responsive Behavior
- **Mobile (< 640px)**: 120x90px mini player with 8px padding
- **Small Tablet (640-768px)**: 160x120px with 12px padding
- **Tablet (768-1024px)**: 200x150px with 12px padding  
- **Desktop (> 1024px)**: 280x180px with 16px padding
- Drag indicator hidden on mobile for cleaner look
- Smaller border radius on mobile (rounded-lg vs rounded-xl)
- Responsive avatar sizing in mini player
- Auto-repositions on screen size changes

## Testing Recommendations

1. **2-User Mode**:
   - Start meeting with 2 participants
   - Verify self video appears in mini player
   - Test dragging to different positions
   - Verify no pin buttons visible

2. **Mode Switching**:
   - Start with 2 users, add 3rd → should switch to grid
   - Remove 3rd user → should return to simple mode
   - Pin a user in 2-user mode → should switch to spotlight
   - Unpin → should return to simple mode

3. **Screen Sharing**:
   - Start screen share in 2-user mode → should switch to spotlight
   - Stop screen share → should return to simple mode

4. **Responsiveness**:
   - Resize window with mini player visible
   - Verify it stays in bounds
   - Test on different screen sizes

## Future Enhancements

Potential improvements:
1. Persist mini player position/corner preference in localStorage
2. Allow resizing the mini player
3. Picture-in-picture mode integration
4. Minimize/maximize mini player option
5. Swipe gestures for quick corner switching on mobile
