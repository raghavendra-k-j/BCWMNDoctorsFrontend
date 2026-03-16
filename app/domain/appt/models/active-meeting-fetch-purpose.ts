export enum ActiveMeetingFetchPurpose {
    /**
     * Used when checking if a meeting is actively in progress/online.
     * Uses a shorter timeout threshold.
     */
    ACTIVE_MEETING = "ACTIVE_MEETING",

    /**
     * Used when fetching unclosed meetings to show notifications to users.
     * Uses a longer timeout threshold so that a meeting isn't considered active forever just because it hasn't properly closed,
     * but remains "active" from a notification perspective for a longer period.
     */
    UNCLOSED_NOTIFICATION = "UNCLOSED_NOTIFICATION"
}