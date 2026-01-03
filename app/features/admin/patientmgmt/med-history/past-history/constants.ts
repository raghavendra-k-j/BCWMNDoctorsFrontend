

export const LAYOUT_HEIGHTS = {
    QUESTION_HEADER: 73,  // Past History Question sticky header height
    TABLE_HEADER: 48,     // PAST HISTORY table header height
    COLUMN_HEADER: 48,    // Column headers (Disease, Status, etc.) height
} as const;

// Calculate sticky positions automatically
export const STICKY_POSITIONS = {
    QUESTION: 0,                                                    // top: 0px
    TABLE_HEADER: LAYOUT_HEIGHTS.QUESTION_HEADER,                   // top: 73px
    COLUMN_HEADER: LAYOUT_HEIGHTS.QUESTION_HEADER + LAYOUT_HEIGHTS.TABLE_HEADER, // top: 121px
} as const;

// Helper function to get sticky top style
export const getStickyTop = (position: keyof typeof STICKY_POSITIONS) => ({
    top: `${STICKY_POSITIONS[position]}px`
});