import type { ActiveMeetingInfo } from "@/domain/appt/models/meeting-details";
import type { ApptDetails } from "@/domain/appt/models/appt-details";

/**
 * Confirmed active appointment data passed to forms
 * Only contains the necessary details, not the entire store
 */
export interface ConfirmedActiveAppointment {
    activeMeetingInfo: ActiveMeetingInfo;
    apptDetails: ApptDetails;
}

export type ModalMode = 'confirmation' | 'warning';
