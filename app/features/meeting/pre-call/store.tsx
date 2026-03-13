import { toAppError } from "@/core/error/app-error-factory";
import { formatDateTime } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import { AttendeeRole, PresenceLocation } from "@/domain/appt/models/meeting-details";
import { joinMeeting } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { showEarlyJoinWarningToast } from "../components/toast";
import type { MeetingStore } from "../store";
import type { MeetingZoneStore } from "../zone-store";
import { DeviceSetupStore } from "./device-setup-store";
import { PreCallPhase, type JoinIssue } from "./models";
import { NetworkQualityStore } from "./network-quality-store";
import { getPreCallJoinIssues } from "./utils";

export const PreCallContext = createContext<PreCallStore | null>(null);
export const usePreCallStore = () => {
    const store = useContext(PreCallContext);
    if (!store) {
        throw new Error("usePreCallStore must be used within a PreCallContext.Provider");
    }
    return store;
}

/**
 * PreCallStore manages the preparation phase before joining a meeting.
 * Handles device setup, network quality testing, and meeting join flow.
 */
export class PreCallStore {

    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;
    deviceSetupStore: DeviceSetupStore;
    networkQualityStore: NetworkQualityStore;

    currentPhase: PreCallPhase = PreCallPhase.APPOINTMENT_DETAILS;
    joinState: DataState<void> = DataState.init();
    showJoinIssuesModal: boolean = false;

    private isMounted: boolean = false;
    private skipEarlyJoinCheck: boolean = false;
    private disposers: (() => void)[] = [];

    constructor({ meetingStore, meetingZone }: { meetingStore: MeetingStore; meetingZone: MeetingZoneStore }) {
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;
        this.deviceSetupStore = new DeviceSetupStore({ preCallStore: this });
        this.networkQualityStore = new NetworkQualityStore({ meetingStore: this.meetingStore });

        makeObservable(this, {
            currentPhase: observable.ref,
            joinState: observable.ref,
            showJoinIssuesModal: observable.ref,
            canJoinMeeting: computed,
            isJoiningEarly: computed,
        });
    }

    get t(): TFunction {
        return this.meetingStore.t;
    }

    get canJoinMeeting(): boolean {
        return this.meetingZone.heartbeatStore.isLiveNow;
    }

    get heartbeatStore() {
        return this.meetingZone.heartbeatStore;
    }

    get isJoiningEarly(): boolean {
        if (this.skipEarlyJoinCheck) return false;

        const role = this.meetingStore.meetingDetails.attendeeRole;
        if (role !== AttendeeRole.DOCTOR) return false;

        const startsAt = this.meetingStore.meetingDetails.startsAt;
        const now = new Date();
        const secondsUntilStart = (startsAt.getTime() - now.getTime()) / 1000;
        const threshold = this.meetingStore.meetingConfig.earlyJoinWarningSeconds;

        return secondsUntilStart > threshold;
    }

    mount(): void {
        if (this.isMounted) return;
        this.isMounted = true;

        this.networkQualityStore.mount();
        this.deviceSetupStore.mount();
        this.meetingZone.heartbeatStore.startHeartbeat({ location: PresenceLocation.IN_LOBBY, sessionToken: null });

        this.disposers.push(
            reaction(
                () => this.meetingZone.heartbeatStore.isLiveNow,
                (canJoin) => {
                    if (canJoin && this.joinState.isError) {
                        runInAction(() => {
                            this.joinState = DataState.init();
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
    }

    unmount(): void {
        if (!this.isMounted) return;
        this.isMounted = false;

        this.disposers.forEach(dispose => dispose());
        this.disposers = [];
        this.deviceSetupStore.unmount();
        this.networkQualityStore.unmount();
    }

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

    private showEarlyJoinWarning(): void {
        const startsAt = this.meetingStore.meetingDetails.startsAt;
        const scheduledTime = formatDateTime(startsAt);

        showEarlyJoinWarningToast(
            this.t,
            scheduledTime,
            () => this.confirmEarlyJoin()
        );
    }

    private async confirmEarlyJoin(): Promise<void> {
        this.skipEarlyJoinCheck = true;
        return this.proceedWithJoin();
    }

    async joinMeeting(): Promise<void> {
        // Check for early join first (doctors only)
        if (this.isJoiningEarly) {
            this.showEarlyJoinWarning();
            return;
        }

        return this.proceedWithJoin();
    }

    private async proceedWithJoin(): Promise<void> {
        const issues = this.getJoinIssues();
        if (issues.length > 0) {
            this.openJoinIssuesModal();
            return;
        }
        try {
            runInAction(() => {
                this.joinState = DataState.loading();
            }); 
            const meetingToken = (await joinMeeting(
                this.meetingStore.meetingLink,
                this.meetingStore.participantId,
                this.meetingStore.password
            )).getOrThrow();
            runInAction(() => {
                this.joinState = DataState.data(undefined);
                this.meetingZone.enterCallRoom({
                    localParticipant: this.meetingStore.localParticipant,
                    meetingToken: meetingToken,
                });
            });
        }
        catch (error) {
            logger.error("Failed to join meeting:", error);
            runInAction(() => {
                this.joinState = DataState.error(toAppError(error));
            });
        }
    }
}