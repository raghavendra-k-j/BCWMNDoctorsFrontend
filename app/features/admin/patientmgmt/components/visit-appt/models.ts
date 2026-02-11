export enum VisitApptViewState {
    INIT = "INIT",
    AUTO_FETCH_VIEW = "AUTO_FETCH_VIEW",
    NO_LINKED_APPT_FOUND = "NO_LINKED_APPT_FOUND",
    APPT_DETAILS_VIEW = "APPT_DETAILS_VIEW",
    LOADING_LAST_VISIT_APPT = "LOADING_LAST_VISIT_APPT",
    LOADING_MANUAL_APPT = "LOADING_MANUAL_APPT",
    SELECT_APPT_MANUALLY = "SELECT_APPT_MANUALLY",
}

/**
 * Context indicating how we arrived at the NO_LINKED_APPT_FOUND state.
 * This helps display contextual messages to users.
 */
export enum NoLinkedApptContext {
    /** No active meeting found during auto-fetch */
    NO_ACTIVE_MEETING = "NO_ACTIVE_MEETING",
    /** Active meeting exists but appointment is for a different patient */
    MEETING_PATIENT_MISMATCH = "MEETING_PATIENT_MISMATCH",
    /** Active meeting appointment is already linked to another visit */
    MEETING_ALREADY_LINKED = "MEETING_ALREADY_LINKED",
    /** Existing visit has no associated appointment */
    VISIT_HAS_NO_APPT = "VISIT_HAS_NO_APPT",
    /** User manually unlinked the appointment */
    MANUALLY_UNLINKED = "MANUALLY_UNLINKED",
}