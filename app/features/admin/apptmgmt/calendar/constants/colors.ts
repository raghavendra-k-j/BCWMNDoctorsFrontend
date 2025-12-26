/**
 * Calendar Color Classes
 * 
 * This file maps to CSS classes defined in styles.css
 * All colors are dynamic and controlled via CSS variables
 */

export const CALENDAR_COLORS = {
  // Appointment Status Colors
  status: {
    CONFIRMED: {
      main: "status-confirmed-main",
      dot: "status-confirmed-dot",
      badge: "status-confirmed-badge"
    },
    TENTATIVE: {
      main: "status-tentative-main",
      dot: "status-tentative-dot",
      badge: "status-tentative-badge"
    },
    COMPLETED: {
      main: "status-completed-main",
      dot: "status-completed-dot",
      badge: "status-completed-badge"
    },
    CANCELLED: {
      main: "status-cancelled-main",
      dot: "status-cancelled-dot",
      badge: "status-cancelled-badge"
    },
    DRAFT: {
      main: "status-draft-main",
      dot: "status-draft-dot",
      badge: "status-draft-badge"
    },
    DEFAULT: {
      main: "status-default-main",
      dot: "status-default-dot",
      badge: "status-default-badge"
    }
  },

  // Error States
  error: {
    banner: "calendar-error-banner",
    title: "calendar-error-title",
    description: "calendar-error-description",
    retryButton: "calendar-error-retry-button",
    fullPageIcon: "calendar-error-full-page-icon"
  },

  // Filter Bar
  filter: {
    activeBar: "calendar-filter-active-bar",
    activeLabel: "calendar-filter-active-label",
    badge: "calendar-filter-badge",
    badgeClose: "calendar-filter-badge-close",
    icon: "calendar-filter-icon"
  },

  // Controls
  controls: {
    container: "calendar-controls-container",
    viewToggleContainer: "calendar-view-toggle-container",
    viewToggleActive: "calendar-view-toggle-active",
    viewToggleInactive: "calendar-view-toggle-inactive",
    navButtonHover: "calendar-nav-button",
    navIcon: "calendar-nav-icon",
    todayButton: "calendar-today-button",
    dateRangeText: "calendar-date-range-text",
    sectionTitle: "calendar-section-title",
    toggleBg: "calendar-view-toggle-container",
    toggleInactive: "calendar-view-toggle-inactive"
  },

  // Grid
  grid: {
    container: "calendar-grid-container",
    headerText: "calendar-grid-header-text",
    dayBg: "calendar-day-bg",
    dayBorder: "calendar-day-border",
    dayHover: "calendar-day-hover",
    dayText: "calendar-day-text",
    todayBorder: "calendar-today-border",
    todayBg: "calendar-today-bg",
    todayText: "calendar-today-text",
    timeSlotText: "calendar-time-slot-text",
    timeSlotBorder: "calendar-time-slot-border",
    moreText: "calendar-more-text",
    appointmentText: "calendar-appointment-text",
    appointmentSubtext: "calendar-appointment-subtext"
  },

  // Loading & Empty States
  state: {
    loadingSpinner: "calendar-loading-spinner",
    loadingText: "calendar-loading-text",
    emptyIcon: "calendar-empty-icon",
    emptyTitle: "calendar-empty-title",
    emptyText: "calendar-empty-text"
  },

  // Primary Actions
  primary: {
    action: "calendar-primary-action"
  },

  // Form Elements
  form: {
    radio: "calendar-form-radio"
  },

  // Sidebar
  sidebar: {
    container: "calendar-sidebar-container",
    headerIcon: "calendar-sidebar-header-icon",
    headerTitle: "calendar-sidebar-header-title",
    totalBadge: "calendar-sidebar-total-badge",
    summaryBg: "calendar-sidebar-summary-bg",
    summaryTitle: "calendar-sidebar-summary-title",
    summaryCard: "calendar-sidebar-summary-card",
    summaryText: "calendar-sidebar-summary-text",
    summaryCount: "calendar-sidebar-summary-count",
    dateHeader: "calendar-sidebar-date-header",
    filterSelect: "calendar-sidebar-filter-select",
    filterFocusRing: "calendar-sidebar-filter-select",
    listHeader: "calendar-sidebar-list-header",
    appointmentCard: "calendar-sidebar-appointment-card",
    patientName: "calendar-sidebar-patient-name",
    timeText: "calendar-sidebar-time-text",
    icon: "calendar-sidebar-icon",
    emptyText: "calendar-sidebar-empty-text"
  }
};
