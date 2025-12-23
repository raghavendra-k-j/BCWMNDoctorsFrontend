import { SIDEBAR_COLORS } from './sidebar-colors';

export const CALENDAR_COLORS = {
  // Appointment Status Colors (used in badges and calendar items)
  status: {
    CONFIRMED: 'primary',
    TENTATIVE: 'gigas',
    COMPLETED: 'success',
    CANCELLED: 'destructive',
    DRAFT: 'warning',
    DEFAULT: 'teal',
  },

  // Error Message & State Colors
  error: {
    banner: 'bg-(--color-error-50) border-(--color-error-200) text-(--color-error-700)',
    title: 'text-(--color-error-800)',
    description: 'text-(--color-error-600)',
    retryButton: 'bg-(--color-error-100) hover:bg-(--color-error-200) text-(--color-error-700)',
    fullPageIcon: 'bg-(--color-error-100) text-(--color-error-600)',
  },

  // Filter Bar & Badge Colors
  filter: {
    activeBar: 'bg-(--color-neutral-50) border-(--color-border-default)',
    activeLabel: 'text-(--color-text-secondary)',
    badge: 'bg-(--color-primary-100) text-(--color-primary-700)',
    badgeClose: 'hover:text-(--color-primary-900)',
    icon: 'text-(--color-text-tertiary)',
  },

  // Calendar Navigation & View Controls
  controls: {
    container: 'bg-(--color-surface) border-(--color-border-default)',
    viewToggleContainer: 'bg-(--color-neutral-100)',
    viewToggleActive: 'bg-(--color-surface) text-(--color-primary-600) shadow-sm',
    viewToggleInactive: 'text-(--color-text-secondary) hover:text-(--color-text-strong)',
    navButtonHover: 'hover:bg-(--color-neutral-100)',
    navIcon: 'text-(--color-text-secondary)',
    todayButton: 'bg-(--color-neutral-100) hover:bg-(--color-neutral-200) text-(--color-text-default)',
    dateRangeText: 'text-(--color-text-strong)',
    sectionTitle: 'text-(--color-text-strong)',
    toggleBg: 'bg-(--color-neutral-100)',
    toggleInactive: 'text-(--color-text-secondary) hover:text-(--color-text-strong)',
  },

  // Calendar Grid (Day, Week, Month views)
  grid: {
    container: 'bg-(--color-surface) border-(--color-border-default)',
    headerText: 'text-(--color-text-secondary)',
    dayBg: 'bg-(--color-neutral-50)',
    dayBorder: 'border-(--color-border-default)',
    dayHover: 'hover:border-(--color-primary-300)',
    dayText: 'text-(--color-text-default)',
    todayBorder: 'border-(--color-primary-600)',
    todayBg: 'bg-(--color-primary-50)',
    todayText: 'text-(--color-primary-600)',
    timeSlotText: 'text-(--color-text-secondary)',
    timeSlotBorder: 'border-(--color-border-default)',
    moreText: 'text-(--color-text-tertiary)',
    appointmentText: 'text-(--color-text-strong)',
    //apptext
    appointmentSubtext: 'text-(--color-text-strong)',
  },

  // Loading & Empty State Colors
  state: {
    loadingSpinner: 'text-(--color-primary-600)',
    loadingText: 'text-(--color-text-secondary)',
    emptyIcon: 'text-(--color-neutral-300)',
    emptyTitle: 'text-(--color-text-strong)',
    emptyText: 'text-(--color-text-secondary)',
  },

  // Primary Actions (e.g., "New Appointment", "Try Again")
  primary: {
    action: 'bg-(--color-primary-600) hover:bg-(--color-primary-700) text-(--color-on-primary)',
  },

  // Form elements (Radios, Checkboxes)
  form: {
    radio: 'text-(--color-primary-600) focus:ring-(--color-primary-500)',
  },

  // Sidebar specific colors
  sidebar: SIDEBAR_COLORS
};

/**
 * Helper functions to get specific styles from a color name
 */
export const getStatusMainStyle = (colorName: string) => 
  `bg-(--color-${colorName}-50) border border-(--color-${colorName}-200) text-(--color-${colorName}-700)`;

export const getStatusDotStyle = (colorName: string) => 
  `bg-(--color-${colorName}-500)`;

export const getStatusBadgeStyle = (colorName: string) => 
  `bg-(--color-${colorName}-50) text-(--color-${colorName}-700) border border-(--color-${colorName}-200)`;
