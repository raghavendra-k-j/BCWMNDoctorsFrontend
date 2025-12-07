import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { generateMeetingToken } from "@/domain/appt/services/meeting-service";
import { meetingNamespace } from "@/i18n/namespaces";
import { DataState } from "@/ui/utils/data-state";
import type { LocalAudioTrack, LocalVideoTrack } from "@zoom/videosdk";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { LocalParticipant, MeetingStartCountdown } from "../models";
import type { MeetingStore } from "../store";
import { validateGuestName } from "../ui-utils";
import type { MeetingZoneStore } from "../zone-store";
import { DeviceSetupStore } from "./device-setup-store";
import { PreCallPhase } from "./models";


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

    currentPhase: PreCallPhase = PreCallPhase.APPOINTMENT_DETAILS;

    // Guest Name and Error
    guestName: string = "";
    guestNameError: string | null = null;

    // Device Setup
    deviceSetupStore: DeviceSetupStore;
    prepareJoinState: DataState<void> = DataState.init();

    // Countdown Timer
    countdown: MeetingStartCountdown = {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalSeconds: 0,
        isPast: false,
        isEnded: false,
    };
    countdownTimer: number | null = null;


    // Video Preview
    localVideoTrack: LocalVideoTrack | null = null;
    localAudioTrack: LocalAudioTrack | null = null;
    videoPreviewElement: HTMLVideoElement | null = null;
    isVideoOn: boolean = false;
    isAudioOn: boolean = false;
    videoToggleState: DataState<void> = DataState.init();
    audioToggleState: DataState<void> = DataState.init();


    constructor({ meetingStore, meetingZone }: { meetingStore: MeetingStore; meetingZone: MeetingZoneStore; }) {
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;
        this.deviceSetupStore = new DeviceSetupStore({ preCallStore: this });

        makeObservable(this, {
            // Phase
            currentPhase: observable.ref,

            // Guest
            guestName: observable.ref,
            guestNameError: observable.ref,

            // Device Setup
            deviceSetupStore: observable.ref,

            // Countdown
            countdown: observable.ref,
            countdownTimer: observable.ref,
            isMeetingTime: computed,

            // Preview
            isVideoOn: observable.ref,
            isAudioOn: observable.ref,
            videoToggleState: observable.ref,
            audioToggleState: observable.ref,
        });
    }


    //#region Lifecycle
    mount(): void {
        this.startCountdownTimerIfNeeded();
        if(this.meetingStore.autoJoin) {
            runInAction(() => {
                this.currentPhase = PreCallPhase.DEVICE_SETUP;
            });
        }
    }

    unmount(): void {
        this.stopCountdownTimerIfNeeded();
    }
    //#endregion



    //#region Common Getters
    get t(): TFunction {
        return this.meetingStore.t;
    }


    get isMeetingTime(): boolean {
        return this.countdown.isPast && !this.countdown.isEnded;
    }
    //#endregion



    //#region Phase Navigation
    goToDeviceSetup(): void {
        // Update the guest name
        if (this.meetingStore.optLocalParticipant === null) {
            // No Participant found, Update guest name to trigger errors
            this.setGuestName(this.guestName);
            if (this.guestNameError) {
                // Guest name is invalid, Stop here
                return;
            }
        }

        // Update the phase as device setup
        runInAction(() => {
            this.currentPhase = PreCallPhase.DEVICE_SETUP;
        });
    }

    goToAppointmentDetails(): void {
        runInAction(() => {
            this.currentPhase = PreCallPhase.APPOINTMENT_DETAILS;
        });
    }
    //#endregion


    //#region Guest Name
    setGuestName(value: string): void {
        runInAction(() => {
            this.guestName = value;
            const error = validateGuestName(value);
            this.guestNameError = error ? this.t(error, { ns: meetingNamespace }) : null;
        });
    }
    //#endregion


    //#region Validate Join Meeting
    updateParticipantValidation(): boolean {
        const localParticipant = this.meetingStore.optLocalParticipant;
        if (!localParticipant) {
            this.setGuestName(this.guestName);
            return this.guestNameError === null;
        }
        else {
            runInAction(() => {
                this.guestNameError = null;
            });
            return true;
        }
    }

    validateJoinMeeting(): boolean {
        const isValid = this.updateParticipantValidation();
        return isValid;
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

    //#region Countdown Timer
    async startCountdownTimerIfNeeded(): Promise<void> {
        if (this.countdownTimer !== null) return;
        this.updateCountdown();
        this.countdownTimer = window.setInterval(() => this.updateCountdown(), 1000);
    }


    updateCountdown(): void {
        const { startsAt, endsAt } = this.meetingStore.meetingDetails;
        runInAction(() => {
            const now = new Date();
            const isEnded = now >= endsAt;
            const isPast = now >= startsAt;
            let totalSeconds = 0;
            let days = 0, hours = 0, minutes = 0, seconds = 0;
            if (!isEnded && !isPast) {
                const diffMs = startsAt.getTime() - now.getTime();
                totalSeconds = Math.floor(diffMs / 1000);
                days = Math.floor(totalSeconds / 86400);
                hours = Math.floor((totalSeconds % 86400) / 3600);
                minutes = Math.floor((totalSeconds % 3600) / 60);
                seconds = totalSeconds % 60;
            }
            this.countdown = {
                days,
                hours,
                minutes,
                seconds,
                totalSeconds,
                isPast,
                isEnded,
            };
        });
    }

    stopCountdownTimerIfNeeded(): void {
        if (this.countdownTimer !== null) {
            clearInterval(this.countdownTimer);
            this.countdownTimer = null;
        }
    }
    //#endregion






}