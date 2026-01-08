export const STICKY_POSITIONS = {
    QUESTION: 0,
    TABLE_HEADER: 60,
    COLUMN_HEADER: 112,
} as const;

export const getStickyTop = (position: keyof typeof STICKY_POSITIONS) => ({
    top: `${STICKY_POSITIONS[position]}px`,
});