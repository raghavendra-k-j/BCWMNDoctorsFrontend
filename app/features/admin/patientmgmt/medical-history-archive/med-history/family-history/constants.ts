export const LAYOUT_HEIGHTS = {
    TABLE_HEADER: 52,
    COLUMN_HEADER: 48,
} as const;

export const STICKY_POSITIONS = {
    TABLE_HEADER: 0,
    COLUMN_HEADER: LAYOUT_HEIGHTS.TABLE_HEADER,
} as const;

export const getStickyTop = (position: keyof typeof STICKY_POSITIONS) => ({
    top: `${STICKY_POSITIONS[position]}px`
});