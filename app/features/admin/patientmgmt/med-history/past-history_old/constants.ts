export const LAYOUT_HEIGHTS = {
    QUESTION_HEADER: 57,
    TABLE_HEADER: 68,
    COLUMN_HEADER: 48,
} as const;

export const STICKY_POSITIONS = {
    QUESTION: 0,
    TABLE_HEADER: LAYOUT_HEIGHTS.QUESTION_HEADER,
    COLUMN_HEADER: LAYOUT_HEIGHTS.QUESTION_HEADER + LAYOUT_HEIGHTS.TABLE_HEADER,
} as const;

export const getStickyTop = (position: keyof typeof STICKY_POSITIONS) => ({
    top: `${STICKY_POSITIONS[position]}px`
});