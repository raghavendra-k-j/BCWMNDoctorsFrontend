import { logger } from "@/core/utils/logger";
import type { ActiveSpeaker, Participant, ParticipantPropertiesPayload, VideoClient } from "@zoom/videosdk";
import { ZoomVideoSDK } from "../types";
import type { ActiveScreenShareChangePayload, MeetingActiveSpeaker, JoinMeetingParams, MeetingClient, MeetingMediaDeviceInfo, MeetingUser, MeetingUserPropertiesPayload, PeerScreenShareStateChangePayload } from "./meeting-client";


export class ZoomMeetingClient implements MeetingClient {

    private isInitialized: boolean = false;
    private _zoomClient: typeof VideoClient | null = null;

    // Internal event listener storage
    private _listeners: Map<string, Set<Function>> = new Map();

    // Zoom SDK handler references (for cleanup)
    private _zoomSdkHandlers: { [key: string]: (payload: any) => void } = {};

    async initialize(): Promise<void> {
        if (this.isInitialized && this._zoomClient) {
            return;
        }
        const zoomClient = ZoomVideoSDK.createClient();
        await zoomClient.init("en-IN", "CDN", { patchJsMedia: true });
        this._zoomClient = zoomClient;
        this.setUpEventListeners();
        this.isInitialized = true;
    }

    get zoomClient(): typeof VideoClient {
        if (!this._zoomClient) {
            throw new Error("Zoom Client accessed before initialization");
        }
        return this._zoomClient;
    }

    private checkInitialized() {
        if (!this.isInitialized || !this._zoomClient) {
            throw new Error("ZoomMeetingClient is not initialized. Call initialize() before using other methods.");
        }
    }

    /**
     * Centralized mapper to convert Zoom Participant to MeetingUser.
     * Reduces code duplication.
     */
    private _mapParticipant(user: ParticipantPropertiesPayload | Participant): MeetingUser {
        return {
            id: user.userId,
            name: user.displayName || 'Unknown',
            isInFailover: user.isInFailover || false,
            sharerOn: user.sharerOn || false,
            isVideoOn: user.bVideoOn || false,
            isMicOn: !user.muted || false,
        };
    }


    private _mapParticipantPayload(user: ParticipantPropertiesPayload): MeetingUserPropertiesPayload {
        return {
            id: user.userId,
            name: user.displayName,
            sharerOn: user.sharerOn,
            isInFailover: user.isInFailover,
            isVideoOn: user.bVideoOn,
            isMicOn: !user.muted,
        };
    }


    private setUpEventListeners() {
        if (!this._zoomClient) return;

        const handleUserAdded = (payload: Array<ParticipantPropertiesPayload>) => {
            this._handleUserChange(payload, 'users-joined');
        };

        const handleUserRemoved = (payload: Array<ParticipantPropertiesPayload>) => {
            this._handleUserChange(payload, 'users-left');
        };

        const handleUserUpdated = (payload: Array<ParticipantPropertiesPayload>) => {
            this._handleUserUpdate(payload);
        }

        const handlePassivelyStopShare = () => {
            this._emit('passively-stop-share', null);
        };

        const handlePeerShareStateChange = (payload: PeerScreenShareStateChangePayload) => {
            this._handlePeerShareStateChange(payload, 'peer-share-state-change');
        };

        const handleActiveShareChange = (payload: ActiveScreenShareChangePayload) => {
            this._handleActiveShareChange(payload, 'active-share-change');
        };

        const handleActiveSpeaker = (payload: Array<ActiveSpeaker>) => {
            this._handleActiveSpeaker(payload);
        };

        this._zoomSdkHandlers = {
            'user-added': handleUserAdded,
            'user-removed': handleUserRemoved,
            'user-updated': handleUserUpdated,
            'passively-stop-share': handlePassivelyStopShare,
            'peer-share-state-change': handlePeerShareStateChange,
            'active-share-change': handleActiveShareChange,
            'active-speaker': handleActiveSpeaker,
        };
        this._zoomClient.on('user-added', handleUserAdded);
        this._zoomClient.on('user-removed', handleUserRemoved);
        this._zoomClient.on('user-updated', handleUserUpdated);
        this._zoomClient.on('passively-stop-share', handlePassivelyStopShare);
        this._zoomClient.on('peer-share-state-change', handlePeerShareStateChange);
        this._zoomClient.on('active-share-change', handleActiveShareChange);
        this._zoomClient.on('active-speaker', handleActiveSpeaker);
    }



    private _handleUserChange(payload: Array<ParticipantPropertiesPayload>, eventName: 'users-joined' | 'users-left' | 'user-updated') {
        if (!payload) return;
        const participants = payload.map(user => this._mapParticipant(user));
        this._emit(eventName, participants);
    }

    private _handleUserUpdate(payload: Array<ParticipantPropertiesPayload>) {
        if (!payload) return;
        const participants = payload.map(user => this._mapParticipantPayload(user));
        this._emit('users-updated', participants);
    }


    private _handlePeerShareStateChange(payload: PeerScreenShareStateChangePayload, eventName: 'peer-share-state-change') {
        if (!payload) return;
        this._emit(eventName, payload);
    }

    private _handleActiveShareChange(payload: ActiveScreenShareChangePayload, eventName: 'active-share-change') {
        if (!payload) return;
        this._emit(eventName, payload);
    }

    private _handleActiveSpeaker(payload: Array<ActiveSpeaker>) {
        const activeSpeakers: MeetingActiveSpeaker[] = payload.map((user) => {
            return {
                userId: user.userId,
                displayName: user.displayName
            }
        });
        this._emit('active-speaker', activeSpeakers);
    }


    cleanup() {
        if (!this._zoomClient) return;
        Object.entries(this._zoomSdkHandlers).forEach(([event, handler]) => {
            this._zoomClient?.off(event, handler);
        });
        this._zoomSdkHandlers = {};
        this._listeners.clear();
        this.isInitialized = false;
        this._zoomClient = null;
        ZoomVideoSDK.destroyClient();
    }

    async join(params: JoinMeetingParams): Promise<void> {
        this.checkInitialized();
        await this.zoomClient.join(params.sessionId, params.sessionToken, params.userName);
    }

    async leave({ endMeeting }: { endMeeting: boolean; }): Promise<void> {
        this.checkInitialized();
        await this.zoomClient.leave(endMeeting);
    }

    async removeUser(userId: number): Promise<void> {
        await this.zoomClient.removeUser(userId);
    }

    getAllUsers(): Promise<MeetingUser[]> {
        this.checkInitialized();
        const users = this.zoomClient.getAllUser();
        return Promise.resolve(users.map((u: Participant) => this._mapParticipant(u)));
    }

    getCurrentUser(): Promise<MeetingUser> {
        this.checkInitialized();
        const user = this.zoomClient.getCurrentUserInfo();
        return Promise.resolve(this._mapParticipant(user));
    }

    isScreenSharingWithVideoElement(): boolean {
        return this.zoomClient.getMediaStream().isStartShareScreenWithVideoElement();
    }

    async startScreenShare(canvas: HTMLCanvasElement | HTMLVideoElement): Promise<void> {
        await this.zoomClient.getMediaStream().startShareScreen(canvas);
    }

    async stopScreenShare(): Promise<void> {
        await this.zoomClient.getMediaStream().stopShareScreen();
    }

    async attachScreenShareView(userId: number): Promise<HTMLElement> {
        this.checkInitialized();
        const stream = this.zoomClient.getMediaStream();
        const element = await stream.attachShareView(userId);
        return element as HTMLElement;
    }

    async detachScreenShareView(userId: number): Promise<HTMLElement> {
        this.checkInitialized();
        const stream = this.zoomClient.getMediaStream();
        const element = await stream.detachShareView(userId);
        return element as HTMLElement;
    }


    async attachVideo(userId: number, quality: number): Promise<HTMLElement> {
        return await this.zoomClient.getMediaStream().attachVideo(userId, quality) as HTMLElement;
    }

    async detachVideo(userId: number): Promise<void> {
        this.zoomClient.getMediaStream().detachVideo(userId);
    }

    // Device Management
    async getMicrophones(): Promise<MeetingMediaDeviceInfo[]> {
        const micList = this.zoomClient.getMediaStream().getMicList();
        return micList.map((mic) => ({
            deviceId: mic.deviceId,
            label: mic.label,
        }));
    }

    async getCameras(): Promise<MeetingMediaDeviceInfo[]> {
        const cameraList = this.zoomClient.getMediaStream().getCameraList();
        return cameraList.map((camera) => ({
            deviceId: camera.deviceId,
            label: camera.label,
        }));
    }

    async getSpeakers(): Promise<MeetingMediaDeviceInfo[]> {
        const speakerList = this.zoomClient.getMediaStream().getSpeakerList();
        return speakerList.map((speaker) => ({
            deviceId: speaker.deviceId,
            label: speaker.label,
        }));
    }

    async selectMicrophone(deviceId: string): Promise<void> {
        await this.zoomClient.getMediaStream().switchMicrophone(deviceId);
    }

    async selectCamera(deviceId: string): Promise<void> {
        await this.zoomClient.getMediaStream().switchCamera(deviceId);
    }

    async selectSpeaker(deviceId: string): Promise<void> {
        await this.zoomClient.getMediaStream().switchSpeaker(deviceId);
    }

    async startVideo(): Promise<void> {
        const mediaStream = this.zoomClient.getMediaStream();
        await mediaStream.startVideo();
    }
    async stopVideo(): Promise<void> {
        const mediaStream = this.zoomClient.getMediaStream();
        await mediaStream.stopVideo();
    }
    async startAudio(): Promise<void> {
        const mediaStream = this.zoomClient.getMediaStream();
        await mediaStream.startAudio();
    }
    async stopAudio(): Promise<void> {
        const mediaStream = this.zoomClient.getMediaStream();
        await mediaStream.stopAudio();
    }

    on(event: "users-joined" | "users-left", callback: (users: Array<MeetingUser>) => void): void;
    on(event: "users-updated", callback: (users: Array<MeetingUserPropertiesPayload>) => void): void;
    on(event: "passively-stop-share", callback: () => void): void;
    on(event: "peer-share-state-change", callback: (payload: PeerScreenShareStateChangePayload) => void): void;
    on(event: "active-share-change", callback: (payload: ActiveScreenShareChangePayload) => void): void;
    on(event: "active-speaker", callback: (payload: MeetingActiveSpeaker[]) => void): void;
    on(event: string, callback: Function): void {
        const set = this._listeners.get(event) ?? new Set();
        set.add(callback);
        this._listeners.set(event, set);
    }

    off(event: "users-joined" | "users-left", callback: (users: Array<MeetingUser>) => void): void;
    off(event: "users-updated", callback: (users: Array<MeetingUserPropertiesPayload>) => void): void;
    off(event: "passively-stop-share", callback: () => void): void;
    off(event: "peer-share-state-change", callback: (payload: PeerScreenShareStateChangePayload) => void): void;
    off(event: "active-share-change", callback: (payload: ActiveScreenShareChangePayload) => void): void;
    off(event: "active-speaker", callback: (payload: MeetingActiveSpeaker[]) => void): void;
    off(event: string, callback: Function): void {
        const set = this._listeners.get(event);
        if (!set) return;
        set.delete(callback);
        if (set.size === 0) {
            this._listeners.delete(event);
        }
    }

    private _emit(event: string, payload: any) {
        const set = this._listeners.get(event);
        if (!set) return;
        set.forEach((cb) => {
            try { cb(payload); } catch (err) { logger.error('Event callback error', err); }
        });
    }
}