import { logger } from "@/core/utils/logger";
import { toAppError } from "@/core/error/app-error-factory";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import type { ActiveMeetingStore } from "./store";
import type { ConfirmedActiveAppointment, ModalMode } from "./types";

/**
 * Result type returned to parent component after user decision
 */
export type ActiveAppointmentResult =
    | { status: 'confirmed'; data: ConfirmedActiveAppointment }
    | { status: 'independent' };

/**
 * Store for handling active appointment confirmation flow
 * Manages modal state and returns a clean result to parent
 */
export class ActiveAppointmentStore {
    private activeMeetingStore: ActiveMeetingStore;

    // UI State
    showModal: boolean = false;
    modalMode: ModalMode = 'confirmation';
    dataState: 'init' | 'loading' = 'init';

    // Result (null until user decides)
    result: ActiveAppointmentResult | null = null;

    constructor(activeMeetingStore: ActiveMeetingStore) {
        this.activeMeetingStore = activeMeetingStore;
        makeObservable(this, {
            showModal: observable,
            modalMode: observable,
            dataState: observable,
            result: observable,
            isDecisionMade: computed,
            initializeCheck: action,
            confirm: action,
            decline: action,
        });
    }

    get isDecisionMade(): boolean {
        return this.result !== null;
    }

    /**
     * Initialize the check for active meeting
     * Call this when the form loads with the current patient ID
     */
    initializeCheck(currentPatientId: string): void {
        const activeMeeting = this.activeMeetingStore.optActiveMeeting;

        if (!activeMeeting) {
            // No active meeting, mark as independent visit
            runInAction(() => {
                this.result = { status: 'independent' };
            });
            return;
        }

        // Check if patient IDs match
        const isPatientMatch = activeMeeting.patientId === currentPatientId;

        runInAction(() => {
            this.modalMode = isPatientMatch ? 'confirmation' : 'warning';
            this.showModal = true;
        });
    }

    /**
     * User confirmed - store the active appointment data
     */
    confirm(): void {
        try {
            const activeMeeting = this.activeMeetingStore.optActiveMeeting;
            const apptDetails = this.activeMeetingStore.optApptDetails;

            if (!activeMeeting || !apptDetails) {
                logger.error("Active meeting or appointment details not found during confirmation");
                this.decline();
                return;
            }

            runInAction(() => {
                this.result = {
                    status: 'confirmed',
                    data: {
                        activeMeetingInfo: activeMeeting,
                        apptDetails: apptDetails
                    }
                };
                this.showModal = false;
            });
        } catch (e) {
            logger.error("Failed to confirm active appointment", e);
            const appError = toAppError(e);
            runInAction(() => {
                this.showModal = false;
                // On error, treat as independent visit
                this.result = { status: 'independent' };
            });
        }
    }

    /**
     * User declined - independent visit
     */
    decline(): void {
        runInAction(() => {
            this.result = { status: 'independent' };
            this.showModal = false;
        });
    }
}
