import { logger } from "@/core/utils/logger";
import { meetingNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MeetingStore } from "../store";
import { validateGuestName } from "../ui-utils";
import { DataState } from "@/ui/utils/data-state";
import type { MeetingZoneStore } from "../zone-store";


//#region Context and Hook
export const PreCallContext = createContext<PreCallStore | null>(null);
export const usePreCallStore = () => {
    const store = useContext(PreCallContext);
    if (!store) {
        throw new Error("usePreCallStore must be used within a PreCallContext.Provider");
    }
    return store;
}
//#endregion



export class PreCallStore {

    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;

    guestName: string = "";
    guestNameError: string | null = null;

    isSettingsOpen: boolean = false;
    isMicOn: boolean = false;
    isCameraOn: boolean = false;
    cameraToggleState: DataState<void> = DataState.init();
    micToggleState: DataState<void> = DataState.init();

    constructor({ meetingStore, meetingZone }: { meetingStore: MeetingStore; meetingZone: MeetingZoneStore; }) {
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;

        makeObservable(this, {
            guestName: observable.ref,
            guestNameError: observable.ref,

            isSettingsOpen: observable.ref,
            isMicOn: observable.ref,
            isCameraOn: observable.ref,
            cameraToggleState: observable.ref,
            micToggleState: observable.ref,
        });
    }

    get t(): TFunction {
        return this.meetingStore.t;
    }

    setGuestName(value: string): void {
        runInAction(() => {
            this.guestName = value;
            const error = validateGuestName(value);
            this.guestNameError = error ? this.t(error, { ns: meetingNamespace }) : null;
        });
    }

    startDeviceCheck(): void {
        logger.debug("Starting device check...");
    }

    validateJoinMeeting(): boolean {
        const localParticipant = this.meetingStore.optLocalParticipant;
        if (localParticipant) {
            // Already joined with a participant
            return true;
        }
        else {
            // Joined as guest, validate guest name
            this.setGuestName(this.guestName);
            if (this.guestNameError) {
                return false;
            }
        }
        return false;
    }





    joinMeeting(): void {
        if (!this.validateJoinMeeting()) {
            logger.debug("Join meeting validation failed.");
            return;
        }
    }

    toggleSettings(): void {
        runInAction(() => {
            this.isSettingsOpen = !this.isSettingsOpen;
        });
    }

    async toggleCamera() {
        if(!this.meetingZone.isCameraPermissionGranted) {
            // Request camera permission
            await this.meetingZone.showCameraPermissionModal();
            if(!this.meetingZone.isCameraPermissionGranted) {
                // Permission still not granted
                return;
            }
        }

        runInAction(() => {
            this.isCameraOn = !this.isCameraOn;
        });
    }

    async toggleMic(): Promise<void> {
        if(!this.meetingZone.isMicrophonePermissionGranted) {
            // Request microphone permission
            await this.meetingZone.showMicPermissionModal();
            if(!this.meetingZone.isMicrophonePermissionGranted) {
                // Permission still not granted
                return;
            }
        }

        runInAction(() => {
            this.isMicOn = !this.isMicOn;
        });
    }

}