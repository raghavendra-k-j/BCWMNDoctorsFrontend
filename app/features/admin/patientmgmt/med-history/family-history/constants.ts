export const STICKY_POSITIONS = {
    TABLE_HEADER: 0,
    COLUMN_HEADER: 52,
} as const;

export const getStickyTop = (position: keyof typeof STICKY_POSITIONS) => ({
    top: `${STICKY_POSITIONS[position]}px`,
});