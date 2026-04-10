import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import type { MeetingParticipant } from "../core/modals";
import type { CallRoomStore } from "./store";

/**
 * ParticipantStore manages all participant-related state and operations.
 * 
 * Responsibilities:
 * - Holds the list of participants in the meeting
 * - Tracks the current participant (self)
 * - Tracks active speakers
 * - Handles participant management actions (remove/kick)
 * - Provides computed views like visibleParticipants
 */
export class ParticipantStore {

    callRoomStore: CallRoomStore;

    /** Current participant (self) in the meeting */
    currentParticipant: MeetingParticipant | null = null;

    /** List of all participants in the meeting */
    participants: MeetingParticipant[] = [];

    /** Set of user IDs who are currently speaking */
    activeSpeakerIds: Set<number> = new Set();

    /** Track remove user operation state per user */
    removeUserState: Map<number, DataState<void>> = new Map();

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            currentParticipant: observable.ref,
            participants: observable.shallow,
            activeSpeakerIds: observable.shallow,
            removeUserState: observable.shallow,

            visibleParticipants: computed,
            currentParticipantId: computed,
            canRemoveParticipants: computed,
        });
    }

    private get meetingClient() {
        return this.callRoomStore.meetingClient;
    }

    get t() {
        return this.callRoomStore.t;
    }

    //#region Computed Properties
    /**
     * Participants that should be visible in the UI.
     * Filters out participants that are in failover state.
     */
    get visibleParticipants(): MeetingParticipant[] {
        return this.participants.filter(p => !p.isInFailover);
    }

    /**
     * ID of the current participant (self).
     */
    get currentParticipantId(): number {
        return this.currentParticipant!.id;
    }

    /**
     * Only the host (Doctor) can remove participants.
     */
    get canRemoveParticipants(): boolean {
        return this.callRoomStore.localParticipant.role === AttendeeRole.DOCTOR;
    }
    //#endregion

    //#region Sync Participants
    /**
     * Fetches the current list of participants from the meeting client
     * and updates the local state.
     */
    async syncParticipants(): Promise<void> {
        try {
            logger.debug("Loading meeting participants...");
            const participants = await this.meetingClient.getAllParticipants();
            runInAction(() => {
                this.participants = participants;
            });
            logger.debug("Meeting participants loaded: " + participants.length);
        }
        catch (error) {
            logger.error("Failed to load meeting participants:", error);
            throw error;
        }
    }

    /**
     * Sets the current participant after joining the meeting.
     */
    setCurrentParticipant(participant: MeetingParticipant): void {
        runInAction(() => {
            this.currentParticipant = participant;
        });
    }
    //#endregion

    //#region Active Speakers
    /**
     * Updates the set of active speaker IDs.
     * Called when the active speaker changes in the meeting.
     */
    updateActiveSpeakers(speakerIds: number[]): void {
        runInAction(() => {
            this.activeSpeakerIds.clear();
            speakerIds.forEach(id => this.activeSpeakerIds.add(id));
        });
    }

    /**
     * Checks if a user is currently an active speaker.
     */
    isActiveSpeaker(userId: number): boolean {
        return this.activeSpeakerIds.has(userId);
    }
    //#endregion

    //#region Remove Participant
    getRemoveUserState(userId: number): DataState<void> {
        return this.removeUserState.get(userId) ?? DataState.init();
    }

    get isCurrentParticipantDoctor(): boolean {
        return this.callRoomStore.localParticipant.role === AttendeeRole.DOCTOR;
    }


    async removeUser(userId: number): Promise<void> {
        if (!this.canRemoveParticipants) {
            logger.warn("User does not have permission to remove participants");
            return;
        }

        // Don't allow removing self
        if (userId === this.currentParticipantId) {
            logger.warn("Cannot remove self from the meeting");
            return;
        }

        const currentState = this.getRemoveUserState(userId);
        if (currentState.isLoading) {
            logger.debug("Remove user already in progress for userId:", userId);
            return;
        }

        try {
            logger.debug("Removing user:", userId);
            runInAction(() => {
                this.removeUserState.set(userId, DataState.loading());
            });

            await this.meetingClient.removeParticipant(userId);

            runInAction(() => {
                this.removeUserState.set(userId, DataState.data(undefined));
                // Clean up state after successful removal
                this.removeUserState.delete(userId);
            });
            logger.debug("User removed successfully:", userId);
        }
        catch (error) {
            logger.error("Failed to remove user:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.removeUserState.set(userId, DataState.error(appError));
            });
        }
    }
    //#endregion
}
