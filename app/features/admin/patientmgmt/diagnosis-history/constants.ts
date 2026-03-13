/**
 * Status labels for diagnosis states
 */
export const STATUS_LABELS: Record<string, string> = {
    ACTIVE: 'Active',
    RESOLVED: 'Resolved',
    'RULED-OUT': 'Ruled-Out',
    RULED_OUT: 'Ruled-Out',
};

/**
 * Filter options for status filtering
 */
export const FILTER_OPTIONS = [
    { value: 'all', label: 'All Statuses' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'RESOLVED', label: 'Resolved' },
    { value: 'RULED-OUT', label: 'Ruled-Out' },
] as const;

export type FilterValue = (typeof FILTER_OPTIONS)[number]['value'];