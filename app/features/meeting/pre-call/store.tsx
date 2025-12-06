import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { generateMeetingToken } from "@/domain/appt/services/meeting-service";
import { meetingNamespace } from "@/i18n/namespaces";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { saveCameraPref } from "../core/local-prefs";
import type { LocalParticipant } from "../models";
import type { MeetingStore } from "../store";
import { validateGuestName } from "../ui-utils";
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
    isTestCallSetupOpen: boolean = false; // Add this
    isMicOn: boolean = false;
    isCameraOn: boolean = false;
    cameraToggleState: DataState<void> = DataState.init();
    micToggleState: DataState<void> = DataState.init();
    prepareJoinState: DataState<void> = DataState.init();


    constructor({ meetingStore, meetingZone }: { meetingStore: MeetingStore; meetingZone: MeetingZoneStore; }) {
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;

        makeObservable(this, {
            guestName: observable.ref,
            guestNameError: observable.ref,

            isSettingsOpen: observable.ref,
            isTestCallSetupOpen: observable.ref, // Add this
            isMicOn: observable.ref,
            isCameraOn: observable.ref,
            cameraToggleState: observable.ref,
            micToggleState: observable.ref,
            prepareJoinState: observable.ref,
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
        runInAction(() => {
            if (this.isTestCallSetupOpen) {
                this.isTestCallSetupOpen = false;
            } else {
                this.isTestCallSetupOpen = true;
                this.isSettingsOpen = false;
            }
        });
    }

    closeTestCallSetup(): void {
        runInAction(() => {
            this.isTestCallSetupOpen = false;
        });
    }

    //#region Validate Join Meeting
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
    //#endregion


    //#region Join Meeting
    async joinMeeting(): Promise<void> {
        if (!this.validateJoinMeeting()) {
            logger.debug("Join meeting validation failed.");
            return;
        }
        logger.debug("Joining meeting...");

        // Generate meeting token
        const meetingToken = await this.generateMeetingToken();
        if (!meetingToken) {
            return;
        }

        const meetingDetails = this.meetingStore.meetingDetails;
        let localParticipant: LocalParticipant;
        const existingParticipant = this.meetingStore.optLocalParticipant;
        if (existingParticipant) {
            localParticipant = existingParticipant;
        }
        else {
            localParticipant = {
                id: this.meetingStore._guestParticipantLocalId!,
                name: this.guestName,
                role: meetingDetails.attendeeRole,
                profilePictureUrl: null,
            };
        }

        runInAction(() => {
            this.prepareJoinState = DataState.data(undefined);
            this.meetingZone.enterCallRoom({
                localParticipant: localParticipant,
                meetingToken: meetingToken,
            });
        });
    }
    //#endregion

    //#region Generate Meeting Token
    private async generateMeetingToken() {
        try {
            logger.debug("Generating meeting token...");
            runInAction(() => {
                this.prepareJoinState = DataState.loading();
            });
            const meetingToken = (await generateMeetingToken(this.meetingStore.meetingLink)).getOrThrow();
            runInAction(() => {
                this.prepareJoinState = DataState.data(undefined);
            });
            logger.debug("Meeting token generated successfully.");
            return meetingToken;
        }
        catch (error) {
            logger.error("Failed to generate meeting token:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.prepareJoinState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Toggle Settings
    toggleSettings(): void {
        runInAction(() => {
            if (this.isSettingsOpen) {
                this.isSettingsOpen = false;
            } else {
                this.isSettingsOpen = true;
                this.isTestCallSetupOpen = false;
            }
        });
    }
    //#endregion


    //#region Toggle Camera
    async toggleCamera() {
        if (!await this.meetingZone.shouldContinueCameraToggle()) {
            return;
        }
        runInAction(() => {
            this.isCameraOn = !this.isCameraOn;
        });
        saveCameraPref(this.isCameraOn);
    }
    //#endregion


    //#region Toggle Microphone
    async toggleMic(): Promise<void> {
        if (!await this.meetingZone.shouldContinueMicrophoneToggle()) {
            return;
        }
        runInAction(() => {
            this.isMicOn = !this.isMicOn;
        });
        saveCameraPref(this.isCameraOn);
    }
    //#endregion

}