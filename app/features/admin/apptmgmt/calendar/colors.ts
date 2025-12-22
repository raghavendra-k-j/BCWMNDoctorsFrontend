/**
 * Calendar Color Constants
 * Centralized color definitions for the calendar module to avoid hardcoded tailwind classes.
 */

export const CALENDAR_COLORS = {
  // Appointment Status Colors (used in badges and calendar items)
  status: {
    CONFIRMED: 'bg-blue-600 border-blue-500 text-blue-100',
    SCHEDULED: 'bg-purple-600 border-purple-500 text-purple-100',
    COMPLETED: 'bg-green-600 border-green-500 text-green-100',
    CANCELLED: 'bg-red-600 border-red-500 text-red-100',
    DRAFT: 'bg-yellow-600 border-yellow-500 text-yellow-100',
    DEFAULT: 'bg-gray-600 border-gray-500 text-gray-100',
  },

  // Error Message & State Colors
  error: {
    banner: 'bg-red-50 border-red-200 text-red-700',
    title: 'text-red-800',
    description: 'text-red-600',
    retryButton: 'bg-red-100 hover:bg-red-200 text-red-700',
    fullPageIcon: 'bg-red-100 text-red-600',
  },

  // Filter Bar & Badge Colors
  filter: {
    activeBar: 'bg-gray-50 border-gray-200',
    activeLabel: 'text-gray-600',
    badge: 'bg-astral-100 text-astral-700',
    badgeClose: 'hover:text-astral-900',
    icon: 'text-gray-500',
  },

  // Calendar Navigation & View Controls
  controls: {
    container: 'bg-white border-gray-200',
    viewToggleContainer: 'bg-gray-100',
    viewToggleActive: 'bg-white text-astral-600 shadow-sm',
    viewToggleInactive: 'text-gray-600 hover:text-gray-900',
    navButtonHover: 'hover:bg-gray-100',
    navIcon: 'text-gray-600',
    todayButton: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    dateRangeText: 'text-gray-900',
    sectionTitle: 'text-gray-900',
    toggleBg: 'bg-gray-100',
    toggleInactive: 'text-gray-600 hover:text-gray-900',
  },

  // Calendar Grid (Day, Week, Month views)
  grid: {
    container: 'bg-white border-gray-200',
    headerText: 'text-gray-600',
    dayBg: 'bg-gray-50',
    dayBorder: 'border-gray-200',
    dayHover: 'hover:border-astral-300',
    dayText: 'text-gray-700',
    todayBorder: 'border-astral-600',
    todayBg: 'bg-astral-50',
    todayText: 'text-astral-600',
    timeSlotText: 'text-gray-500',
    timeSlotBorder: 'border-gray-200',
    moreText: 'text-gray-500',
    appointmentText: 'text-gray-900',
    appointmentSubtext: 'text-gray-600',
  },

  // Loading & Empty State Colors
  state: {
    loadingSpinner: 'text-astral-600',
    loadingText: 'text-gray-600',
    emptyIcon: 'text-gray-300',
    emptyTitle: 'text-gray-900',
    emptyText: 'text-gray-600',
  },

  // Primary Actions (e.g., "New Appointment", "Try Again")
  primary: {
    action: 'bg-astral-600 hover:bg-astral-700 text-white',
  },

  // Form elements (Radios, Checkboxes)
  form: {
    radio: 'text-astral-600 focus:ring-astral-500',
  }
};
