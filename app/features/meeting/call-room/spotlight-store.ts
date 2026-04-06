import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import type { ActiveScreenShareChangePayload, PeerScreenShareStateChangePayload } from "../core/modals";
import { ScreenShareState, SpotlightMode, type SpotlightContent } from "./models";
import type { CallRoomStore } from "./store";


export class SpotlightStore {

    callRoomStore: CallRoomStore;
    screenShareState: ScreenShareState = ScreenShareState.IDLE;
    activeScreenSharerParticipantId: number | null = null;
    pinnedParticipantId: number | null = null;
    toggleScreenShareState: DataState<void> = DataState.init();
    autoPinApplied: boolean = false;
    private _localScreenShareElement: HTMLCanvasElement | HTMLVideoElement | null = null;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            screenShareState: observable.ref,
            activeScreenSharerParticipantId: observable.ref,
            pinnedParticipantId: observable.ref,
            toggleScreenShareState: observable.ref,
            autoPinApplied: observable,

            // Computed
            isLocalUserSharingScreen: computed,
            isRemoteUserScreenSharing: computed,
            hasActiveScreenShare: computed,
            spotlightContent: computed,
            shouldShowSpotlight: computed,
            autoPinTargetUserIdentity: computed,
        });
    }

    //#region Common Getters
    get t() {
        return this.callRoomStore.t;
    }

    get currentParticipantId() {
        return this.callRoomStore.participantStore.currentParticipantId;
    }

    private get meetingClient() {
        return this.callRoomStore.meetingClient;
    }

    get isLocalUserSharingScreen(): boolean {
        return this.screenShareState === ScreenShareState.SHARING;
    }

    get isRemoteUserScreenSharing(): boolean {
        return this.screenShareState === ScreenShareState.VIEWING;
    }

    get hasActiveScreenShare(): boolean {
        return this.activeScreenSharerParticipantId !== null;
    }

    get shouldUseVideoElement(): boolean {
        return this.meetingClient.isScreenShareWithVideoElement();
    }

    get spotlightContent(): SpotlightContent {
        // Screen share takes priority
        if (this.hasActiveScreenShare) {
            return {
                mode: SpotlightMode.SCREEN_SHARE,
                userId: this.activeScreenSharerParticipantId,
            };
        }

        // Then pinned user
        if (this.pinnedParticipantId !== null) {
            return {
                mode: SpotlightMode.PINNED_USER,
                userId: this.pinnedParticipantId,
            };
        }

        // No spotlight
        return {
            mode: SpotlightMode.NONE,
            userId: null,
        };
    }

    get shouldShowSpotlight(): boolean {
        const content = this.spotlightContent;
        if(content.mode === SpotlightMode.NONE) {
            return false;
        }
        return this.callRoomStore.participantStore.visibleParticipants.some(p => p.id === content.userId);
    }

    private get localParticipant() {
        return this.callRoomStore.localParticipant;
    }

    private get meetingDetails() {
        return this.callRoomStore.meetingDetails;
    }

    /**
     * Determines the target participant's userIdentity to auto-pin based on the current participant's role.
     * Uses ID-based matching (userIdentity contains doctorId or patientId from backend).
     * - Doctor → pin Patient (patientId)
     * - Patient → pin Doctor (doctorId)
     * - Guest → no auto-pin (returns null)
     */
    get autoPinTargetUserIdentity(): string | null {
        const role = this.localParticipant.role;
        const doctorId = this.meetingDetails.doctorInfo.doctorId;
        const patientId = this.meetingDetails.patientInfo.patientId;

        switch (role) {
            case AttendeeRole.DOCTOR:
                // Doctor should pin the Patient
                return patientId;
            case AttendeeRole.PATIENT:
                // Patient should pin the Doctor
                return doctorId;
            case AttendeeRole.GUEST:
            default:
                // Guests don't have auto-pin
                return null;
        }
    }
    //#endregion


    //#region Local Screen Share Element Management
    setLocalShareElement(element: HTMLCanvasElement | HTMLVideoElement | null): void {
        this._localScreenShareElement = element;
    }

    getLocalShareElement(): HTMLCanvasElement | HTMLVideoElement | null {
        return this._localScreenShareElement;
    }

    private createLocalShareElement(): HTMLCanvasElement | HTMLVideoElement {
        if (this.shouldUseVideoElement) {
            const video = document.createElement("video");
            video.autoplay = true;
            video.muted = true;
            video.playsInline = true;
            video.style.width = "100%";
            video.style.height = "100%";
            video.style.objectFit = "contain";
            return video;
        } else {
            const canvas = document.createElement("canvas");
            canvas.width = 1920;
            canvas.height = 1080;
            canvas.style.width = "100%";
            canvas.style.height = "100%";
            canvas.style.objectFit = "contain";
            return canvas;
        }
    }
    //#endregion

    //#region Start Screen Share
    async startScreenShare(): Promise<boolean> {
        if (this.toggleScreenShareState.isLoading) {
            logger.debug("Screen share toggle already in progress");
            return false;
        }
        if (!this._localScreenShareElement) {
            // Create element if not already set
            this._localScreenShareElement = this.createLocalShareElement();
        }
        const element = this._localScreenShareElement;
        try {
            runInAction(() => {
                this.toggleScreenShareState = DataState.loading();
            });
            logger.debug("Starting screen share...");
            await this.meetingClient.startScreenShare(element);
            runInAction(() => {
                this.screenShareState = ScreenShareState.SHARING;
                this.activeScreenSharerParticipantId = this.currentParticipantId;
                this.toggleScreenShareState = DataState.data(undefined);
            });
            logger.debug("Screen share started successfully");
            return true;
        }
        catch (error) {
            logger.error("Failed to start screen share:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.toggleScreenShareState = DataState.error(appError);
            });
            return false;
        }
    }
    //#endregion


    //#region Stop Screen Share
    async stopScreenShare(): Promise<boolean> {
        if (this.toggleScreenShareState.isLoading) {
            logger.debug("Screen share toggle already in progress");
            return false;
        }
        try {
            runInAction(() => {
                this.toggleScreenShareState = DataState.loading();
            });
            logger.debug("Stopping screen share...");
            await this.meetingClient.stopScreenShare();
            runInAction(() => {
                this.screenShareState = ScreenShareState.IDLE;
                this.activeScreenSharerParticipantId = null;
                this.toggleScreenShareState = DataState.data(undefined);
            });
            logger.debug("Screen share stopped successfully");
            return true;
        }
        catch (error) {
            logger.error("Failed to stop screen share:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.toggleScreenShareState = DataState.error(appError);
            });
            return false;
        }
    }


    ///#region Toggle Screen Share
    async toggleScreenShare(): Promise<boolean> {
        if (this.isLocalUserSharingScreen) {
            return this.stopScreenShare();
        } else {
            return this.startScreenShare();
        }
    }
    //#endregion


    //#region Remote Screen Share View Management
    async attachRemoteShareView(userId: number, container: HTMLElement): Promise<HTMLElement | null> {
        try {
            logger.debug(`Attaching remote share view for user ${userId}`);
            const result = await this.meetingClient.attachShareView(userId);
            if (result instanceof Error) {
                logger.error(`Failed to attach share view for user ${userId}: ${result.message}`);
                return null;
            }
            if (result instanceof HTMLElement) {
                container.appendChild(result);
                logger.debug(`Successfully attached share view for user ${userId}`);
                return result;
            }
            logger.warn(`Unexpected result from attachShareView for user ${userId}:`, result);
            return null;
        } catch (error) {
            logger.error(`Failed to attach share view for user ${userId}:`, error);
            return null;
        }
    }


    async detachRemoteShareView(userId: number): Promise<void> {
        try {
            logger.debug(`Detaching remote share view for user ${userId}`);
            const elements = await this.meetingClient.detachShareView(userId);
            if (Array.isArray(elements)) {
                elements.forEach(el => el.remove());
            } else if (elements instanceof HTMLElement) {
                elements.remove();
            }
        } catch (error) {
            logger.error(`Failed to detach share view for user ${userId}:`, error);
        }
    }
    //#endregion


    //#region Pinning Users
    pinUser(userId: number): void {
        logger.debug(`Pinning user ${userId}`);
        runInAction(() => {
            this.pinnedParticipantId = userId;
        });
    }

    unpinUser(): void {
        logger.debug("Unpinning user");
        runInAction(() => {
            this.pinnedParticipantId = null;
        });
    }

    togglePinUser(userId: number): void {
        if (this.pinnedParticipantId === userId) {
            this.unpinUser();
        } else {
            this.pinUser(userId);
        }
    }

    isUserPinned(userId: number): boolean {
        return this.pinnedParticipantId === userId;
    }

    /**
     * Attempts to auto-pin a participant based on the current participant's role.
     * This should be called when participants are synced or when a new participant joins.
     * Auto-pin only applies once per session.
     * Uses userIdentity (doctorId/patientId) for identification instead of name.
     */
    tryAutoPin(): void {
        // Skip if auto-pin was already applied
        if (this.autoPinApplied) {
            return;
        }

        const targetUserIdentity = this.autoPinTargetUserIdentity;
        if (!targetUserIdentity) {
            logger.debug("No auto-pin target userIdentity determined for current role");
            return;
        }

        const participants = this.callRoomStore.participantStore.participants;
        
        // Find the target participant by userIdentity (ID-based matching)
        const targetParticipant = participants.find(
            p => p.userIdentity === targetUserIdentity && p.id !== this.currentParticipantId
        );

        if (targetParticipant) {
            logger.debug(`Auto-pinning participant: ${targetParticipant.name} (userIdentity: ${targetParticipant.userIdentity})`);
            runInAction(() => {
                this.pinnedParticipantId = targetParticipant.id;
                this.autoPinApplied = true;
            });
        } else {
            logger.debug(`Auto-pin target with userIdentity "${targetUserIdentity}" not found in current participants`);
        }
    }

    /**
     * Resets the auto-pin state. Use this when rejoining or resetting the meeting.
     */
    resetAutoPin(): void {
        runInAction(() => {
            this.autoPinApplied = false;
        });
    }

    /**
     * Ensures the target participant (other role) is pinned when the window is minimized.
     * Unlike tryAutoPin(), this can be called repeatedly and does NOT set autoPinApplied.
     * Idempotent — no-op if the target is already pinned or not yet in the meeting.
     */
    ensureTargetPinnedForMinimize(): void {
        const targetUserIdentity = this.autoPinTargetUserIdentity;
        if (!targetUserIdentity) return;

        const participants = this.callRoomStore.participantStore.participants;
        const targetParticipant = participants.find(
            p => p.userIdentity === targetUserIdentity && p.id !== this.currentParticipantId
        );

        if (targetParticipant && this.pinnedParticipantId !== targetParticipant.id) {
            logger.debug(`Ensuring target pinned for minimize: ${targetParticipant.name} (userIdentity: ${targetParticipant.userIdentity})`);
            runInAction(() => {
                this.pinnedParticipantId = targetParticipant.id;
            });
        }
    }
    //#endregion


    //#region Sync Existing Screen Shares on Join
    syncExistingScreenShares(): void {
        const participants = this.callRoomStore.participantStore.participants;
        const sharingParticipant = participants.find(p => p.isScreenSharing);
        if (sharingParticipant) {
            logger.debug(`Found existing screen share from user ${sharingParticipant.id} on join`);
            runInAction(() => {
                this.activeScreenSharerParticipantId = sharingParticipant.id;
                this.screenShareState = sharingParticipant.id === this.currentParticipantId
                    ? ScreenShareState.SHARING
                    : ScreenShareState.VIEWING;
            });
        } else {
            logger.debug("No existing screen shares found on join");
        }
    }
    //#endregion


    //#region Screen Share Event Handlers
    onPassivelyStopShare(): void {
        logger.debug("Screen share passively stopped (browser control)");
        runInAction(() => {
            this.screenShareState = ScreenShareState.IDLE;
            this.activeScreenSharerParticipantId = null;
        });
    }

    onPeerShareStateChange(payload: PeerScreenShareStateChangePayload): void {
        const { action, userId } = payload;
        logger.debug(`Peer share state change: user ${userId} - ${action}`);
        runInAction(() => {
            if (action === 'Start') {
                this.activeScreenSharerParticipantId = userId;
                this.screenShareState = userId === this.currentParticipantId
                    ? ScreenShareState.SHARING
                    : ScreenShareState.VIEWING;
            }
            else if (action === 'Stop') {
                if (this.activeScreenSharerParticipantId === userId) {
                    this.activeScreenSharerParticipantId = null;
                    this.screenShareState = ScreenShareState.IDLE;
                }
            }
        });
    }

    onActiveShareChange(payload: ActiveScreenShareChangePayload): void {
        const { state, userId } = payload;
        logger.debug(`Active share change: user ${userId} - ${state}`);
        runInAction(() => {
            if (state === 'Active') {
                this.activeScreenSharerParticipantId = userId;
                this.screenShareState = userId === this.currentParticipantId
                    ? ScreenShareState.SHARING
                    : ScreenShareState.VIEWING;
            } else if (state === 'Inactive') {
                if (this.activeScreenSharerParticipantId === userId) {
                    this.activeScreenSharerParticipantId = null;
                    this.screenShareState = ScreenShareState.IDLE;
                }
            }
        });
    }
    //#endregion
}