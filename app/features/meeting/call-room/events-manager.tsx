import { logger } from "@/core/utils/logger";
import { showChatMessageToast, showParticipantJoinedToast, showParticipantLeftToast, showSpeakingWhileMutedToast } from "../components/toast";
import { CALL_SOUND_FILES } from "../constants";
import { ConnectionState, type ConnectionChangePayload } from "../core/meeting-client";
import type { ActiveScreenShareChangePayload, ActiveSpeaker, MeetingChatMessage, MeetingParticipant, MeetingParticipantPayload, PeerScreenShareStateChangePayload } from "../core/modals";
import { PostCallReason, type DeviceChangePayload } from "../models";
import { OpenedCallPanel } from "./models";
import type { CallRoomStore } from "./store";

export class MeetingEventsManager {

    callRoomStore: CallRoomStore;

    // Bound handlers for cleanup
    private _onUsersJoined = this.onUsersJoined.bind(this);
    private _onUsersLeft = this.onUsersLeft.bind(this);
    private _onUsersUpdated = this.onUsersUpdated.bind(this);
    private _onPassivelyStopShare = this.onPassivelyStopShare.bind(this);
    private _onPeerShareStateChange = this.onPeerShareStateChange.bind(this);
    private _onActiveShareChange = this.onActiveShareChange.bind(this);
    private _onActiveSpeaker = this.onActiveSpeaker.bind(this);
    private _onChatMessage = this.onChatMessage.bind(this);
    private _onConnectionChange = this.onConnectionChange.bind(this);
    private _onSpeakingWhileMuted = this.onSpeakingWhileMuted.bind(this);

    // Track if speaking-while-muted toast has been shown
    private _hasSpeakingWhileMutedToastBeenShown = false;

    // Device change handlers
    private _onMicrophoneChange = this.onMicrophoneChange.bind(this);
    private _onSpeakerChange = this.onSpeakerChange.bind(this);
    private _onCameraChange = this.onCameraChange.bind(this);

    // Unsubscribe functions for device change listeners
    private _deviceChangeUnsubscribers: (() => void)[] = [];

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;
    }

    private get meetingClient() {
        return this.callRoomStore.meetingClient;
    }

    private get screenShareStore() {
        return this.callRoomStore.spotlightStore;
    }

    private get meetingZone() {
        return this.callRoomStore.meetingZone;
    }

    //#region Event Subscription
    addEventListeners() {
        // User events
        this.meetingClient.on('users-joined', this._onUsersJoined);
        this.meetingClient.on('users-left', this._onUsersLeft);
        this.meetingClient.on('users-updated', this._onUsersUpdated);

        // Screen share events
        this.meetingClient.on('passively-stop-share', this._onPassivelyStopShare);
        this.meetingClient.on('peer-share-state-change', this._onPeerShareStateChange);
        this.meetingClient.on('active-share-change', this._onActiveShareChange);

        // Audio events
        this.meetingClient.on('active-speaker', this._onActiveSpeaker);
        // Chat events
        this.meetingClient.on('chat-on-message', this._onChatMessage);

        // Connection events
        this.meetingClient.on('connection-change', this._onConnectionChange);

        // Speaking while muted events
        this.meetingClient.on('speaking-while-muted', this._onSpeakingWhileMuted);

        // Device change events from MeetingZoneStore
        this._deviceChangeUnsubscribers.push(
            this.meetingZone.on('microphone-change', this._onMicrophoneChange),
            this.meetingZone.on('speaker-change', this._onSpeakerChange),
            this.meetingZone.on('camera-change', this._onCameraChange)
        );
    }

    removeEventListeners() {
        // User events
        this.meetingClient.off('users-joined', this._onUsersJoined);
        this.meetingClient.off('users-left', this._onUsersLeft);
        this.meetingClient.off('users-updated', this._onUsersUpdated);

        // Screen share events
        this.meetingClient.off('passively-stop-share', this._onPassivelyStopShare);
        this.meetingClient.off('peer-share-state-change', this._onPeerShareStateChange);
        this.meetingClient.off('active-share-change', this._onActiveShareChange);

        // Audio events
        this.meetingClient.off('active-speaker', this._onActiveSpeaker);
        // Chat events
        this.meetingClient.off('chat-on-message', this._onChatMessage);

        // Connection events
        this.meetingClient.off('connection-change', this._onConnectionChange);

        // Speaking while muted events
        this.meetingClient.off('speaking-while-muted', this._onSpeakingWhileMuted);

        // Device change events
        this._deviceChangeUnsubscribers.forEach(unsubscribe => unsubscribe());
        this._deviceChangeUnsubscribers = [];
    }
    //#endregion

    //#region User Event Handlers
    private async onUsersJoined(users: MeetingParticipant[]) {
        logger.debug("Users joined:", users.length);
        await this.callRoomStore.participantStore.syncParticipants();
        this.callRoomStore.healthStore.onParticipantCountChanged();
        // Try auto-pin in case the target participant just joined
        this.screenShareStore.tryAutoPin();

        // Handle minimized state
        const isMinimized = this.callRoomStore.isViewMinimized || this.callRoomStore.miniPlayerStore.isInPipMode;
        if (isMinimized) {
            // Ensure the target participant is pinned in the mini view
            this.screenShareStore.ensureTargetPinnedForMinimize();

            // Show toast if the target participant (other role) just joined
            const targetUserIdentity = this.screenShareStore.autoPinTargetUserIdentity;
            if (targetUserIdentity) {
                const joinedTarget = users.find(u => u.userIdentity === targetUserIdentity);
                if (joinedTarget) {
                    showParticipantJoinedToast(
                        this.callRoomStore.t,
                        joinedTarget.name
                    );
                }
            }
        }
    }

    private async onUsersLeft(users: MeetingParticipant[]) {
        logger.debug("Users left:", users.length);
        await this.callRoomStore.participantStore.syncParticipants();
        this.callRoomStore.healthStore.onParticipantCountChanged();

        // Show toast if the target participant (other role) left while minimized
        const isMinimized = this.callRoomStore.isViewMinimized || this.callRoomStore.miniPlayerStore.isInPipMode;
        if (isMinimized) {
            const targetUserIdentity = this.screenShareStore.autoPinTargetUserIdentity;
            if (targetUserIdentity) {
                const leftTarget = users.find(u => u.userIdentity === targetUserIdentity);
                if (leftTarget) {
                    showParticipantLeftToast(
                        this.callRoomStore.t,
                        leftTarget.name
                    );
                }
            }
        }
    }

    private async onUsersUpdated(users: MeetingParticipantPayload[]) {
        logger.debug("Users updated:", users.length);
        await this.callRoomStore.participantStore.syncParticipants();
    }
    //#endregion

    //#region Screen Share Event Handlers
    private onPassivelyStopShare() {
        logger.debug("Passively stop share event received");
        this.screenShareStore.onPassivelyStopShare();
    }

    private onPeerShareStateChange(payload: PeerScreenShareStateChangePayload) {
        logger.debug("Peer share state change:", payload);
        this.screenShareStore.onPeerShareStateChange(payload);
    }

    private onActiveShareChange(payload: ActiveScreenShareChangePayload) {
        logger.debug("Active share change:", payload);
        this.screenShareStore.onActiveShareChange(payload);
    }
    //#endregion

    //#region Audio Event Handlers
    private onActiveSpeaker(payload: ActiveSpeaker[]) {
        const speakerIds = payload.map(speaker => speaker.userId);
        this.callRoomStore.participantStore.updateActiveSpeakers(speakerIds);
    }
    //#endregion

    //#region Device Change Handlers
    private onMicrophoneChange(payload: DeviceChangePayload) {
        logger.debug("Microphone change event received:", payload.deviceId);
        this.callRoomStore.mediaStore.switchMicrophone(payload.deviceId);
    }

    private onSpeakerChange(payload: DeviceChangePayload) {
        logger.debug("Speaker change event received:", payload.deviceId);
        this.callRoomStore.mediaStore.switchSpeaker(payload.deviceId);
    }

    private onCameraChange(payload: DeviceChangePayload) {
        logger.debug("Camera change event received:", payload.deviceId);
        this.callRoomStore.mediaStore.switchCamera(payload.deviceId);
    }
    //#endregion

    //#region Chat Event Handler
    private onChatMessage(payload: MeetingChatMessage) {
        logger.debug("Chat message received:", payload);

        // Use addMessage for real-time updates to avoid race conditions
        // with multiple concurrent syncMessages() API calls
        this.callRoomStore.chatStore.addMessage(payload);

        const isChatPanelOpen = this.callRoomStore.openedPanel === OpenedCallPanel.CHAT;
        const isFromCurrentUser = payload.sender.userId === this.callRoomStore.participantStore.currentParticipantId;
        if (!isFromCurrentUser) {
            this.meetingZone.playSound(CALL_SOUND_FILES.MESSAGE_RECEIVED);
        }
        if (!isChatPanelOpen && !isFromCurrentUser) {
            showChatMessageToast(payload, () => {
                this.callRoomStore.togglePanel(OpenedCallPanel.CHAT);
            });
        }
    }
    //#endregion

    //#region Connection Event Handler
    private onConnectionChange(payload: ConnectionChangePayload) {
        logger.debug("Connection change event received:", payload);

        if (payload.state === ConnectionState.Closed) {
            // Exit PiP before transitioning — ensures DOM is moved back to main window
            // before React unmounts CallRoomView on phase transition
            if (this.callRoomStore.miniPlayerStore.isInPipMode) {
                this.callRoomStore.miniPlayerStore.togglePip();
            }

            let reason = PostCallReason.ENDED_BY_USER;

            if (payload.reason === "ended by host") {
                reason = PostCallReason.ENDED_BY_HOST;
            } else if (payload.reason === "kicked by host" || payload.reason === "expeled by host") {
                reason = PostCallReason.KICKED_BY_HOST;
            }

            logger.info(`Session ended (${reason}), transitioning to post-call`);
            this.meetingZone.enterPostCall(reason);

        } else if (payload.state === ConnectionState.Reconnecting) {
            logger.info("Connection reconnecting...");

        } else if (payload.state === ConnectionState.Fail) {
            // Exit PiP before transitioning
            if (this.callRoomStore.miniPlayerStore.isInPipMode) {
                this.callRoomStore.miniPlayerStore.togglePip();
            }

            logger.error("Connection failed:", payload.reason, payload.errorCode);
            this.meetingZone.enterPostCall(PostCallReason.CONNECTION_FAILED, payload.errorCode);
        }
    }
    //#endregion

    //#region Speaking While Muted Event Handler
    private onSpeakingWhileMuted() {
        logger.debug("Speaking while muted event received");
        if (this._hasSpeakingWhileMutedToastBeenShown) {
            return;
        }
        this._hasSpeakingWhileMutedToastBeenShown = true;
        showSpeakingWhileMutedToast(
            this.callRoomStore.t,
            () => {
                this.callRoomStore.mediaStore.toggleMic();
            }
        );
    }
    //#endregion

}