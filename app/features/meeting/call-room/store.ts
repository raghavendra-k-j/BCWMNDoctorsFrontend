import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { AttendeeRole, type MeetingToken } from "@/domain/appt/models/meeting-details";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MeetingClient } from "../core";
import { getCameraPref, getMicPref, saveCameraPref, saveMicPref } from "../core/local-prefs";
import { type MeetingParticipant } from "../core/modals";
import { MediaDeviceState, type LocalParticipant } from "../models";
import { MeetingStore } from "../store";
import { MeetingZoneStore } from "../zone-store";
import { MeetingEventsManager } from "./events-manager";
import { MiniPlayerStore } from "./mini-player-store";
import { OpenedCallPanel } from "./models";
import { ParticipantManageStore } from "./participants-manage-store";
import { SpotlightStore } from "./spotlight-store";

//#region Context and Hook
export const CallRoomContext = createContext<CallRoomStore | null>(null);
export const useCallRoomStore = () => {
    const store = useContext(CallRoomContext);
    if (!store) {
        throw new Error("useCallRoomStore must be used within a CallRoomContext.Provider");
    }
    return store;
}
//#endregion


export class CallRoomStore {

    meetingToken: MeetingToken;
    localParticipant: LocalParticipant;
    meetingClient: MeetingClient;

    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;

    miniPlayerStore: MiniPlayerStore;
    spotlightStore: SpotlightStore;
    participantManageStore: ParticipantManageStore;
    eventsManager: MeetingEventsManager;

    clientSetupState: DataState<void> = DataState.init();
    joinStatus: DataState<void> = DataState.init();

    openedPanel: OpenedCallPanel = OpenedCallPanel.NONE;

    _currentParticipant: MeetingParticipant | null = null;
    participants: MeetingParticipant[] = [];
    activeSpeakerIds: Set<number> = new Set();


    micState: MediaDeviceState = MediaDeviceState.OFF;
    videoState: MediaDeviceState = MediaDeviceState.OFF;
    micToggleState: DataState<void> = DataState.init();
    videoToggleState: DataState<void> = DataState.init();
    leaveState: DataState<void> = DataState.init();
    isAudioStreamStarted: boolean = false;
    isVideoStreamStarted: boolean = false;

    constructor({ meetingToken, localParticipant, meetingClient, meetingStore, meetingZone }: {
        meetingToken: MeetingToken,
        localParticipant: LocalParticipant,
        meetingClient: MeetingClient,
        meetingStore: MeetingStore,
        meetingZone: MeetingZoneStore
    }) {
        this.meetingToken = meetingToken;
        this.localParticipant = localParticipant;
        this.meetingClient = meetingClient;
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;
        this.participantManageStore = new ParticipantManageStore({ callRoomStore: this });
        this.miniPlayerStore = new MiniPlayerStore({ callRoomStore: this });
        this.spotlightStore = new SpotlightStore({ callRoomStore: this });
        this.eventsManager = new MeetingEventsManager({ callRoomStore: this });

        makeObservable(this, {
            clientSetupState: observable.ref,
            joinStatus: observable.ref,

            openedPanel: observable.ref,

            _currentParticipant: observable.ref,
            participants: observable.shallow,
            activeSpeakerIds: observable.shallow,

            micState: observable.ref,
            videoState: observable.ref,
            micToggleState: observable.ref,
            videoToggleState: observable.ref,
            leaveState: observable.ref,
        });
    }


    //#region Common Getters
    get t() {
        return this.meetingStore.t;
    }

    get meetingDetails() {
        return this.meetingStore.meetingDetails;
    }

    get currentParticipant() {
        return this._currentParticipant!;
    }

    get currentParticipantId() {
        return this.currentParticipant.id;
    }

    get isCurrentParticipantHost() {
        //TODO: Update based on role after backend setup is ready
        return true;
    }

    //#endregion

    //#region Initialize Meeting Client
    async initMeetingClient() {
        try {
            logger.debug("Initializing meeting client");
            runInAction(() => {
                this.clientSetupState = DataState.loading();
            });
            await this.meetingClient.initialize();
            runInAction(() => {
                this.clientSetupState = DataState.data(undefined);
            });
            logger.debug("Meeting client initialized successfully");
        }
        catch (error) {
            logger.error("Failed to initialize meeting client", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.clientSetupState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Join Meeting
    async join() {
        try {
            logger.debug("Joining meeting");
            runInAction(() => {
                this.joinStatus = DataState.loading();
            });
            await this.meetingClient.join({
                sessionId: this.meetingToken.sessionId,
                sesssionToken: this.meetingToken.token,
                userName: this.localParticipant.name,
            });
            runInAction(() => {
                this._currentParticipant = this.meetingClient.requireCurrentParticipant;
                this.joinStatus = DataState.data(undefined);
            });
            logger.debug("Joined meeting successfully");
            this.onJoinSuccessful();
        }
        catch (error) {
            logger.error("Failed to join meeting", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.joinStatus = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Leave Meeting
    async leave() {
        try {
            logger.debug("Leaving meeting...");
            runInAction(() => {
                this.leaveState = DataState.loading();
            });
            const end = this.localParticipant.role === AttendeeRole.DOCTOR;
            logger.debug("Leaving meeting");
            await this.meetingClient.leave({ end: end });
            logger.debug("Left meeting successfully");
            runInAction(() => {
                this.leaveState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to leave meeting", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.leaveState = DataState.error(appError);
            });
        }
        finally {
            window.location.reload();
        }
    }
    //#endregion


    //#region Toggle Panel
    togglePanel(panel: OpenedCallPanel) {
        runInAction(() => {
            if (this.openedPanel === panel) {
                this.openedPanel = OpenedCallPanel.NONE;
            }
            else {
                this.openedPanel = panel;
            }
        });
    }
    //#endregion


    //#region On Join Successful
    async onJoinSuccessful() {
        this.eventsManager.addEventListeners();
        await this.syncParticipants();
        this.spotlightStore.syncExistingScreenShares();
        this.updateMicStateOnJoin();
        this.updateVideoStateOnJoin();
    }
    //#endregion


    //#region Load Participants
    async syncParticipants() {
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
    //#endregion


    //#region Active Speaker
    updateActiveSpeakers(speakerIds: number[]) {
        runInAction(() => {
            this.activeSpeakerIds.clear();
            speakerIds.forEach(id => this.activeSpeakerIds.add(id));
        });
    }

    isActiveSpeaker(userId: number): boolean {
        return this.activeSpeakerIds.has(userId);
    }
    //#endregion


    //#region Toggle Microphone
    async maybeStartAudioStream() {
        logger.debug("Checking if audio stream needs to be started");
        if (this.meetingZone.isMicrophonePermissionGranted) {
            if (!this.isAudioStreamStarted) {
                await this.meetingClient.startAudio();
                this.isAudioStreamStarted = true;
            }
        }
    }

    async updateMicStateOnJoin() {
        logger.debug("Updating microphone state on join based on saved preferences");
        const micPref = getMicPref();
        if (micPref === true) {
            await this.toggleMic({ targetState: MediaDeviceState.ON });
        }
        else {
            await this.toggleMic({ targetState: MediaDeviceState.OFF });
        }
    }

    async toggleMic({ targetState }: { targetState?: MediaDeviceState } = {}) {
        if (!(await this.meetingZone.shouldContinueMicrophoneToggle())) {
            return;
        }
        if (this.micToggleState.isLoading) {
            logger.debug("Microphone toggle is already in progress, skipping duplicate request");
            return;
        }
        try {
            runInAction(() => {
                this.micToggleState = DataState.loading();
            });
            const currentMicState = this.micState;
            const targetMicState = targetState !== undefined ? targetState : (currentMicState === MediaDeviceState.ON ? MediaDeviceState.OFF : MediaDeviceState.ON);
            await this.maybeStartAudioStream();
            if (targetMicState === MediaDeviceState.ON) {
                await this.meetingClient.unmuteAudio();
            }
            else {
                await this.meetingClient.muteAudio();
            }
            runInAction(() => {
                this.micState = targetMicState;
                this.micToggleState = DataState.data(undefined);
                saveMicPref(targetMicState === MediaDeviceState.ON);
            });
        }
        catch (error) {
            logger.error("Failed to toggle microphone", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.micToggleState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Toggle Video
    updateVideoStateOnJoin() {
        logger.debug("Updating video state on join based on saved preferences");
        const videoPref = getCameraPref();
        if (videoPref === true) {
            this.toggleVideo({ targetState: MediaDeviceState.ON });
        }
        else {
            this.toggleVideo({ targetState: MediaDeviceState.OFF });
        }
    }

    async toggleVideo({ targetState }: { targetState?: MediaDeviceState } = {}) {
        if (!(await this.meetingZone.shouldContinueCameraToggle())) {
            return;
        }
        if (this.videoToggleState.isLoading) {
            logger.debug("Video toggle is already in progress, skipping duplicate request");
            return;
        }
        try {
            runInAction(() => {
                this.videoToggleState = DataState.loading();
            });
            const currentVideoState = this.videoState;
            const targetVideoState = targetState !== undefined ? targetState : (currentVideoState === MediaDeviceState.ON ? MediaDeviceState.OFF : MediaDeviceState.ON);
            if (targetVideoState === MediaDeviceState.ON) {
                await this.meetingClient.startVideo();
            }
            else {
                await this.meetingClient.stopVideo();
            }
            runInAction(() => {
                this.videoState = targetVideoState;
                this.videoToggleState = DataState.data(undefined);
                saveCameraPref(targetVideoState === MediaDeviceState.ON);
            });
        }
        catch (error) {
            logger.error("Failed to toggle video", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.videoToggleState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Device Switching
    async switchCamera(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching camera to device: ${deviceId}`);
            await this.meetingClient.switchCamera(deviceId);
            logger.debug("Camera switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch camera", error);
            throw error;
        }
    }

    async switchMicrophone(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching microphone to device: ${deviceId}`);
            await this.meetingClient.switchMicrophone(deviceId);
            logger.debug("Microphone switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch microphone", error);
            throw error;
        }
    }

    async switchSpeaker(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching speaker to device: ${deviceId}`);
            await this.meetingClient.switchSpeaker(deviceId);
            logger.debug("Speaker switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch speaker", error);
            throw error;
        }
    }
    //#endregion
}