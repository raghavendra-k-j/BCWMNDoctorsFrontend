import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { getApptDetails, getOngoingAppointment } from "@/domain/appt/services/apptmgmt-service";
import { getActiveMeeting } from "@/domain/appt/services/meeting-service";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import { MEETING_CONST } from "@/features/meeting/constants";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";

//#region Type Definitions
//Code Review: COMPLETED
export enum DisplayMode {
    MINIMIZED = "minimized",
    MAXIMIZED = "maximized",
}

export type JoinMeetingParams = {
    meetingLink: string;
    participantId: string;
    password: string;
};
//#endregion

//#region Class
//Code Review: COMPLETED
export class InAppMeetingStore {
    joinParams: JoinMeetingParams | null = null;
    displayMode: DisplayMode = DisplayMode.MAXIMIZED;
    hasNavigatedToPatientProfile: boolean = false;

    recommendationState: DataState<void> = DataState.init();
    activeMeetingAppt: ApptDetails | null = null;
    ongoingAppt: ApptDetails | null = null;

    private pollTimerId: ReturnType<typeof setInterval> | null = null;

    constructor() {
        makeObservable(this, {
            joinParams: observable,
            displayMode: observable,
            hasNavigatedToPatientProfile: observable,
            isMinimized: computed,
            isMaximized: computed,
            isOpen: computed,
            minimize: action,
            maximize: action,
            toggleMaximize: action,
            close: action,
            joinMeeting: action,
            markNavigatedToPatientProfile: action,
            recommendationState: observable,
            activeMeetingAppt: observable.ref,
            ongoingAppt: observable.ref,
            hasAnyRecommendation: computed,
        });
    }

    mount() {
        logger.debug("Mounting InApp Meeting Store");
        this.fetchRecommendations();
        this.startPolling();
    }

    unmount() {
        logger.debug("Unmounting InApp Meeting Store");
        this.stopPolling();
    }

    private startPolling() {
        this.stopPolling(); // Ensure no duplicate timers
        this.pollTimerId = setInterval(() => {
            this.fetchRecommendations();
        }, MEETING_CONST.RECOMMENDATION_POLL_INTERVAL);
        logger.debug("Started recommendation polling", { intervalMs: MEETING_CONST.RECOMMENDATION_POLL_INTERVAL });
    }

    private stopPolling() {
        if (this.pollTimerId != null) {
            clearInterval(this.pollTimerId);
            this.pollTimerId = null;
            logger.debug("Stopped recommendation polling");
        }
    }


    //#region Computed Properties
    get isMinimized() {
        return this.displayMode === DisplayMode.MINIMIZED;
    }

    get isMaximized() {
        return this.displayMode === DisplayMode.MAXIMIZED;
    }

    get isOpen() {
        return !!this.joinParams;
    }

    get hasAnyRecommendation() {
        return this.activeMeetingAppt != null || this.ongoingAppt != null;
    }
    //#endregion

    //#region Meeting Lifecycle
    joinMeeting({ meetingLink, participantId, password }: JoinMeetingParams) {
        logger.debug("Joining InApp Meeting");
        runInAction(() => {
            this.joinParams = { meetingLink, participantId, password };
            this.displayMode = DisplayMode.MAXIMIZED;
        });
    }

    close() {
        logger.debug("Closing InApp Meeting");
        runInAction(() => {
            this.joinParams = null;
            this.displayMode = DisplayMode.MAXIMIZED;
        });
    }

    /** Extracts doctor (staff) participant credentials from an appointment and joins the meeting directly */
    joinMeetingFromAppt(appt: ApptDetails): boolean {
        const meetingDetails = appt.meetingDetails;
        if (!meetingDetails) {
            logger.warn("No meeting details found for appointment", appt.apptId);
            return false;
        }

        // Find the staff participant (doctor) by userType
        const doctorParticipant = meetingDetails.participants.find(
            (p) => p.userType?.isStaff === true
        );
        if (!doctorParticipant || !doctorParticipant.password) {
            logger.warn("No doctor participant found for appointment", appt.apptId);
            return false;
        }

        this.joinMeeting({
            meetingLink: meetingDetails.apptMeetingId,
            participantId: doctorParticipant.meetingParticipantId,
            password: doctorParticipant.password,
        });
        return true;
    }

    /** Check if the user is already in a meeting for the given appointment */
    isAlreadyInMeeting(apptId: string): boolean {
        if (!this.joinParams) return false;
        // Compare meetingLink (which is apptMeetingId) with the appointment's meeting ID
        const meetingId = this.activeMeetingAppt?.meetingDetails?.apptMeetingId
            ?? this.ongoingAppt?.meetingDetails?.apptMeetingId;
        return this.isOpen && this.joinParams.meetingLink === meetingId;
    }
    //#endregion

    //#region Display Actions
    minimize() {
        logger.debug("Minimizing InApp Meeting");
        this.displayMode = DisplayMode.MINIMIZED;
    }

    maximize() {
        logger.debug("Maximizing InApp Meeting");
        this.displayMode = DisplayMode.MAXIMIZED;
    }

    toggleMaximize() {
        if (this.isMaximized) {
            this.minimize();
        } else {
            this.maximize();
        }
    }

    markNavigatedToPatientProfile() {
        this.hasNavigatedToPatientProfile = true;
    }
    //#endregion


    //#region Fetch Recommendations
    async fetchRecommendations() {
        try {
            logger.debug("Fetching meeting recommendations");

            // Fetch both in parallel
            const [activeMeetingRes, ongoingApptRes] = await Promise.all([
                getActiveMeeting(),
                getOngoingAppointment(),
            ]);

            let activeMeetingAppt: ApptDetails | null = null;
            let ongoingAppt: ApptDetails | null = null;

            // Resolve active meeting → its appointment details
            if (activeMeetingRes.isData()) {
                const activeMeeting = activeMeetingRes.getData();
                if (activeMeeting != null) {
                    logger.debug("Found Active Meeting", activeMeeting);
                    const apptRes = await getApptDetails(activeMeeting.apptId);
                    if (apptRes.isData()) {
                        const appt = apptRes.getData();
                        const isConfirmedOnline = ApptStatus.CONFIRMED === appt.status && ConsultationMode.ONLINE === appt.consultationMode;
                        if (isConfirmedOnline) {
                            activeMeetingAppt = appt;
                        }
                    }
                }
            }

            // Resolve ongoing appointment
            if (ongoingApptRes.isData()) {
                const ongoingApptData = ongoingApptRes.getData();
                logger.debug("Found Ongoing Appointment", ongoingApptData);
                // Deduplicate: if same appt, active meeting takes priority
                if (activeMeetingAppt == null || activeMeetingAppt.apptId !== ongoingApptData.apptId) {
                    ongoingAppt = ongoingApptData;
                }
            }

            runInAction(() => {
                this.recommendationState = DataState.data(undefined);
                this.activeMeetingAppt = activeMeetingAppt;
                this.ongoingAppt = ongoingAppt;
            });
        }
        catch (error) {
            logger.error("Error fetching meeting recommendations", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.recommendationState = DataState.error(appError);
            });
        }
    }
    //#endregion
}
