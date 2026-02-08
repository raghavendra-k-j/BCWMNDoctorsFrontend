import type { ActiveMeetingInfo } from "@/domain/appt/models/meeting-details";
import type { ApptDetails } from "@/domain/appt/models/appt-details";

/**
 * Combined type containing both active meeting info and appointment details.
 * Code Review: COMPLETED
 */
export type ActiveMeetingAndAppt = {
    activeMeetingInfo: ActiveMeetingInfo;
    apptDetails: ApptDetails;
}