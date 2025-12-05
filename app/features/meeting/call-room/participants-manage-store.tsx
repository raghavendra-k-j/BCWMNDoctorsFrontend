import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import type { CallRoomStore } from "./store";

export class ParticipantManageStore {
    callRoomStore: CallRoomStore;

    removeUserState: Map<number, DataState<void>> = new Map();

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            removeUserState: observable.shallow,
        });
    }

    get t() {
        return this.callRoomStore.t;
    }

    private get meetingClient() {
        return this.callRoomStore.meetingClient;
    }

    //#region Permissions
    /**
     * Only the host (Doctor) can remove participants.
     */
    get canRemoveParticipants(): boolean {
        return this.callRoomStore.localParticipant.role === AttendeeRole.DOCTOR;
    }
    //#endregion

    //#region Remove User
    getRemoveUserState(userId: number): DataState<void> {
        return this.removeUserState.get(userId) ?? DataState.init();
    }

    async removeUser(userId: number): Promise<void> {
        if (!this.canRemoveParticipants) {
            logger.warn("User does not have permission to remove participants");
            return;
        }

        // Don't allow removing self
        if (userId === this.callRoomStore.currentParticipantId) {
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