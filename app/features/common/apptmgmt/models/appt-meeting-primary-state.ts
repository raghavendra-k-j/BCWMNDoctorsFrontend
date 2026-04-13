/**
 * Represents the primary action state for a meeting button on appointment cards.
 *
 * - "join": Meeting is not open - user can join the meeting
 * - "maximize": Meeting is open but not in call room - user can maximize the in-app window
 * - "inProgress": Meeting is active in call room - user can maximize with pulsing indicator
 *
 * @see ApptDetailsStore.meetingPrimaryState
 */
export type ApptMeetingPrimaryState = "join" | "maximize" | "inProgress";
