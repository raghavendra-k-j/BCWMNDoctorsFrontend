import { logger } from "@/core/utils/logger";
import type { ActiveScreenShareChangePayload, ActiveSpeaker, MeetingParticipant, MeetingParticipantPayload, PeerScreenShareStateChangePayload } from "../core/modals";
import type { DeviceChangePayload } from "../models";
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

        // Device change events
        this._deviceChangeUnsubscribers.forEach(unsubscribe => unsubscribe());
        this._deviceChangeUnsubscribers = [];
    }
    //#endregion

    //#region User Event Handlers
    private onUsersJoined(users: MeetingParticipant[]) {
        logger.debug("Users joined:", users.length);
        this.callRoomStore.syncParticipants();
    }

    private onUsersLeft(users: MeetingParticipant[]) {
        logger.debug("Users left:", users.length);
        this.callRoomStore.syncParticipants();
    }

    private onUsersUpdated(users: MeetingParticipantPayload[]) {
        logger.debug("Users updated:", users.length);
        this.callRoomStore.syncParticipants();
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
        this.callRoomStore.updateActiveSpeakers(speakerIds);
    }
    //#endregion

    //#region Device Change Handlers
    private onMicrophoneChange(payload: DeviceChangePayload) {
        logger.debug("Microphone change event received:", payload.deviceId);
        this.callRoomStore.switchMicrophone(payload.deviceId);
    }

    private onSpeakerChange(payload: DeviceChangePayload) {
        logger.debug("Speaker change event received:", payload.deviceId);
        this.callRoomStore.switchSpeaker(payload.deviceId);
    }

    private onCameraChange(payload: DeviceChangePayload) {
        logger.debug("Camera change event received:", payload.deviceId);
        this.callRoomStore.switchCamera(payload.deviceId);
    }
    //#endregion

}