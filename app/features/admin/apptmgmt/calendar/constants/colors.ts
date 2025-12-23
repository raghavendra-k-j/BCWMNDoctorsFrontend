/**
 * Calendar Color Constants
 * Centralized color definitions for the calendar module to avoid hardcoded tailwind classes.
 */

export const CALENDAR_COLORS = {
  // Appointment Status Colors (used in badges and calendar items)
  status: {
    CONFIRMED: {
      main: 'bg-(--color-primary-50) border border-(--color-primary-200) text-(--color-primary-700)',
      dot: 'bg-(--color-primary-500)',
      badge: 'bg-(--color-primary-50) text-(--color-primary-700) border-(--color-primary-200)',
    },
    TENTATIVE: {
      main: 'bg-(--color-gigas-50) border border-(--color-gigas-200) text-(--color-gigas-700)',
      dot: 'bg-(--color-gigas-500)',
      badge: 'bg-(--color-gigas-50) text-(--color-gigas-700) border-(--color-gigas-200)',
    },
    COMPLETED: {
      main: 'bg-(--color-success-50) border border-(--color-success-200) text-(--color-success-700)',
      dot: 'bg-(--color-success-500)',
      badge: 'bg-(--color-success-50) text-(--color-success-700) border-(--color-success-200)',
    },
    CANCELLED: {
      main: 'bg-(--color-destructive-50) bmain ,dot bage order border-(--color-destructive-200) text-(--color-destructive-700)',
      dot: 'bg-(--color-destructive-500)',
      badge: 'bg-(--color-destructive-50) text-(--color-destructive-700) border-(--color-destructive-200)',
    },
    DRAFT: {
      main: 'bg-(--color-warning-50) border border-(--color-warning-200) text-(--color-warning-700)',
      dot: 'bg-(--color-warning-500)',
      badge: 'bg-(--color-warning-50) text-(--color-warning-700) border-(--color-warning-200)',
    },
    DEFAULT: {
      main: 'bg-(--color-teal-50) border border-(--color-teal-200) text-(--color-teal-700)',
      dot: 'bg-(--color-teal-500)',
      badge: 'bg-(--color-teal-50) text-(--color-teal-700) border-(--color-teal-200)',
    },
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
  sidebar: {
    container: 'bg-(--color-surface) border-l border-(--color-border-default)',
    headerIcon: 'text-(--color-primary-600)',
    headerTitle: 'text-(--color-text-strong)',
    totalBadge: 'bg-(--color-neutral-100) text-(--color-text-secondary)',
    summaryBg: 'bg-(--color-primary-50)',
    summaryTitle: 'text-(--color-text-strong)',
    summaryCard: 'bg-(--color-surface) shadow-sm',
    summaryText: 'text-(--color-text-secondary)',
    summaryCount: 'text-(--color-text-strong)',
    dateHeader: 'text-(--color-text-secondary)',
    filterSelect: 'bg-(--color-surface) border-(--color-border-default) text-(--color-text-default)',
    filterFocusRing: 'focus:ring-(--color-primary-500)',
    listHeader: 'bg-(--color-neutral-100) text-(--color-text-secondary)',
    appointmentCard: 'bg-(--color-surface) border-(--color-border-default)',
    patientName: 'text-(--color-text-strong)',
    timeText: 'text-(--color-text-secondary)',
    icon: 'text-(--color-text-tertiary)',
    emptyText: 'text-(--color-text-tertiary)',
  }
};
