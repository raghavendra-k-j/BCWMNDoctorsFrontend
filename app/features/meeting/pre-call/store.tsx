import { PresenceLocation } from "@/domain/appt/models/meeting-details";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { joinMeeting } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MeetingStartCountdown } from "../models";
import type { MeetingStore } from "../store";
import type { MeetingZoneStore } from "../zone-store";
import { DeviceSetupStore } from "./device-setup-store";
import { PreCallPhase, type JoinIssue } from "./models";
import { NetworkQualityStore } from "./network-quality-store";
import { calculateMeetingCountdown, getPreCallJoinIssues } from "./utils";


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


/**
 * PreCallStore manages the preparation phase before joining a meeting.
 * It handles device setup (preview), internet speed testing, guest identity validation, and the meeting start countdown.
 */
export class PreCallStore {

    //#region Properties
    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;

    // Sub-stores
    deviceSetupStore: DeviceSetupStore;
    networkQualityStore: NetworkQualityStore;

    // State
    currentPhase: PreCallPhase = PreCallPhase.APPOINTMENT_DETAILS;
    prepareJoinState: DataState<void> = DataState.init();
    showJoinIssuesModal: boolean = false;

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

    private isMounted: boolean = false;
    private disposers: (() => void)[] = [];
    //#endregion

    //#region Constructor
    constructor({ meetingStore, meetingZone }: { meetingStore: MeetingStore; meetingZone: MeetingZoneStore; }) {
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;
        this.deviceSetupStore = new DeviceSetupStore({ preCallStore: this });
        this.networkQualityStore = new NetworkQualityStore({ meetingStore: this.meetingStore });

        makeObservable(this, {
            // State
            currentPhase: observable.ref,
            prepareJoinState: observable.ref,
            showJoinIssuesModal: observable.ref,

            // Countdown
            countdown: observable.ref,
            countdownTimer: observable.ref,
            
            // Computed
            isMeetingTime: computed,
            canJoinMeeting: computed,
        });
    }
    //#endregion


    //#region Lifecycle
    mount(): void {
        if (this.isMounted) {
            logger.warn("PreCallStore is already mounted");
            return;
        }
        logger.debug("PreCallStore mounting");
        this.isMounted = true;

        this.networkQualityStore.mount();
        this.startCountdownTimerIfNeeded();
        
        // Start heartbeat with IN_LOBBY location
        this.meetingZone.heartbeatStore.start(PresenceLocation.IN_LOBBY);
        
        // Set up reaction to clear error when meeting becomes joinable
        this.disposers.push(
            reaction(
                () => this.meetingZone.heartbeatStore.canJoinMeeting,
                (canJoin) => {
                    if (canJoin && this.prepareJoinState.isError) {
                        logger.debug("Meeting is now joinable, clearing error state");
                        runInAction(() => {
                            this.prepareJoinState = DataState.init();
                        });
                    }
                }
            )
        );
        
        if (this.meetingStore.autoJoin) {
            runInAction(() => {
                this.currentPhase = PreCallPhase.DEVICE_SETUP;
            });
        }

        // Mount device setup store
        this.deviceSetupStore.mount();
        logger.debug("PreCallStore mounted");
    }

    unmount(): void {
        if (!this.isMounted) {
            logger.warn("PreCallStore is not mounted");
            return;
        }
        logger.debug("PreCallStore unmounting");
        this.isMounted = false;

        // Dispose reactions
        this.disposers.forEach(dispose => dispose());
        this.disposers = [];

        // Unmount device setup store
        this.deviceSetupStore.unmount();

        this.networkQualityStore.unmount();
        this.stopCountdownTimerIfNeeded(); // Ensure timer is stopped
        logger.debug("PreCallStore unmounted");
    }
    //#endregion


    //#region Computed / Getters
    get t(): TFunction {
        return this.meetingStore.t;
    }

    get isMeetingTime(): boolean {
        return this.countdown.isPast && !this.countdown.isEnded;
    }
    
    /** Whether the meeting can be joined (doctor is in call and meeting started) */
    get canJoinMeeting(): boolean {
        return this.meetingZone.heartbeatStore.canJoinMeeting;
    }
    
    /** Get the heartbeat store for accessing participant presence */
    get heartbeatStore() {
        return this.meetingZone.heartbeatStore;
    }
    //#endregion


    //#region Actions: Phase Navigation
    goToDeviceSetup(): void {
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


    //#region Actions: Join Issues
    getJoinIssues(): JoinIssue[] {
        return getPreCallJoinIssues(
            this.meetingStore.meetingDetails,
            this.meetingStore.meetingConfig,
            this.meetingZone,
            this.networkQualityStore.lastSpeedTestResult
        );
    }

    openJoinIssuesModal(): void {
        runInAction(() => {
            this.showJoinIssuesModal = true;
        });
    }

    closeJoinIssuesModal(): void {
        runInAction(() => {
            this.showJoinIssuesModal = false;
        });
    }
    //#endregion


    //#region Actions: Join Meeting
    async joinMeeting(): Promise<void> {
        const issues = this.getJoinIssues();
        if (issues.length > 0) {
            this.openJoinIssuesModal();
            return;
        }

        logger.debug("Joining meeting...");

        // Generate meeting token
        const meetingToken = await this.generateMeetingToken();
        if (!meetingToken) {
            return;
        }

        const localParticipant = this.meetingStore.localParticipant;

        runInAction(() => {
            this.prepareJoinState = DataState.data(undefined);
            this.meetingZone.enterCallRoom({
                localParticipant: localParticipant,
                meetingToken: meetingToken,
            });
        });
    }

    private async generateMeetingToken() {
        try {
            logger.debug("Generating meeting token...");
            runInAction(() => {
                this.prepareJoinState = DataState.loading();
            });

            const meetingToken = (await joinMeeting(
                this.meetingStore.meetingLink,
                this.meetingStore.participantId,
                this.meetingStore.password
            )).getOrThrow();
            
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


    //#region Actions: Countdown Timer
    async startCountdownTimerIfNeeded(): Promise<void> {
        if (this.countdownTimer !== null) return;
        this.updateCountdown();
        // Use window.setInterval to ensure correct return type in browser environment, though standard setInterval usually works
        this.countdownTimer = window.setInterval(() => this.updateCountdown(), 1000);
    }

    updateCountdown(): void {
        const { startsAt, endsAt } = this.meetingStore.meetingDetails;
        const newCountdown = calculateMeetingCountdown(startsAt, endsAt);
        
        runInAction(() => {
            this.countdown = newCountdown;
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