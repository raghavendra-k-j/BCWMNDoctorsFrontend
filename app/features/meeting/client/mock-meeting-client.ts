import { logger } from "@/core/utils/logger";
import type { ActiveScreenShareChangePayload, JoinMeetingParams, MeetingActiveSpeaker, MeetingClient, MeetingMediaDeviceInfo, MeetingUser, MeetingUserPropertiesPayload, PeerScreenShareStateChangePayload } from "./meeting-client";

export class MockMeetingClient implements MeetingClient {
    private isInitialized: boolean = false;
    private _listeners: Map<string, Set<Function>> = new Map();

    private _currentUser: MeetingUser | null = null;
    private _users: Map<number, MeetingUser> = new Map();
    private _screenShareUserId: number | null = null;
    private _activeSpeakerInterval: any = null;
    private _activeSpeakerIndex: number = 0;

    // Mock data generation
    private _mockUsers: MeetingUser[] = [
        { id: 101, name: "Alice (Host)", sharerOn: false, isInFailover: false, isVideoOn: true, isMicOn: true },
        { id: 102, name: "Bob", sharerOn: false, isInFailover: true, isVideoOn: false, isMicOn: true },
        { id: 103, name: "Charlie", sharerOn: false, isInFailover: false, isVideoOn: true, isMicOn: false },
    ];

    async initialize(): Promise<void> {
        if (this.isInitialized) return;
        logger.info("[MockMeetingClient] Initializing...");
        await this._simulateDelay(500);
        this.isInitialized = true;
        logger.info("[MockMeetingClient] Initialized");
    }

    async join(params: JoinMeetingParams): Promise<void> {
        this.checkInitialized();
        logger.info("[MockMeetingClient] Joining meeting...", params);
        await this._simulateDelay(1000);

        // Set current user
        this._currentUser = {
            id: 100, // Fixed ID for current user
            name: params.userName || "Me",
            sharerOn: false,
            isInFailover: false,
            isVideoOn: false,
            isMicOn: false
        };
        this._users.set(this._currentUser.id, this._currentUser);

        // Add mock users
        this._mockUsers.forEach(u => this._users.set(u.id, u));

        // Emit users-joined event for existing users (simulating they are already there)
        // In a real scenario, we might get the list after join. 
        // For the mock, we can just say they are there.

        logger.info("[MockMeetingClient] Joined successfully");
        this._startActiveSpeakerSimulation();
    }

    async leave({ endMeeting }: { endMeeting: boolean; }): Promise<void> {
        this.checkInitialized();
        logger.info(`[MockMeetingClient] Leaving meeting (End: ${endMeeting})...`);
        this._stopActiveSpeakerSimulation();
        await this._simulateDelay(500);
        this._users.clear();
        this._currentUser = null;
        this._screenShareUserId = null;

        logger.info("[MockMeetingClient] Left meeting");
    }

    getAllUsers(): Promise<MeetingUser[]> {
        this.checkInitialized();
        return Promise.resolve(Array.from(this._users.values()));
    }

    getCurrentUser(): Promise<MeetingUser> {
        this.checkInitialized();
        if (!this._currentUser) throw new Error("Not joined");
        return Promise.resolve({ ...this._currentUser });
    }

    // Media Controls
    async startVideo(): Promise<void> {
        this.checkInitialized();
        logger.info("[MockMeetingClient] Starting Video...");
        await this._simulateDelay(300);
        if (this._currentUser) {
            this._currentUser.isVideoOn = true;
            this._emitUserUpdated([this._currentUser]);
        }
    }

    async stopVideo(): Promise<void> {
        this.checkInitialized();
        logger.info("[MockMeetingClient] Stopping Video...");
        await this._simulateDelay(300);
        if (this._currentUser) {
            this._currentUser.isVideoOn = false;
            this._emitUserUpdated([this._currentUser]);
        }
    }

    async startAudio(): Promise<void> {
        this.checkInitialized();
        logger.info("[MockMeetingClient] Starting Audio...");
        await this._simulateDelay(300);
        if (this._currentUser) {
            this._currentUser.isMicOn = true;
            this._emitUserUpdated([this._currentUser]);
        }
    }

    async stopAudio(): Promise<void> {
        this.checkInitialized();
        logger.info("[MockMeetingClient] Stopping Audio...");
        await this._simulateDelay(300);
        if (this._currentUser) {
            this._currentUser.isMicOn = false;
            this._emitUserUpdated([this._currentUser]);
        }
    }

    async removeUser(userId: number): Promise<void> {
        this.checkInitialized();
        logger.info(`[MockMeetingClient] Removing user ${userId}...`);
        await this._simulateDelay(300);
        const user = this._users.get(userId);
        if (user) {
            this._users.delete(userId);
            this._emit('users-left', [user]);
        }
    }

    // Screen Share
    isScreenSharingWithVideoElement(): boolean {
        return false; // Mock implementation usually doesn't use video element for share
    }

    async startScreenShare(canvas: HTMLCanvasElement | HTMLVideoElement): Promise<void> {
        this.checkInitialized();
        logger.info("[MockMeetingClient] Starting Screen Share...");
        await this._simulateDelay(500);
        if (this._currentUser) {
            this._currentUser.sharerOn = true;
            this._screenShareUserId = this._currentUser.id;
            this._emitUserUpdated([this._currentUser]);
            this._emit('active-share-change', { state: 'Active', userId: this._currentUser.id });
        }
    }

    async stopScreenShare(): Promise<void> {
        this.checkInitialized();
        logger.info("[MockMeetingClient] Stopping Screen Share...");
        await this._simulateDelay(500);
        if (this._currentUser) {
            this._currentUser.sharerOn = false;
            this._screenShareUserId = null;
            this._emitUserUpdated([this._currentUser]);
            this._emit('active-share-change', { state: 'Inactive', userId: this._currentUser.id });
        }
    }

    async attachScreenShareView(userId: number): Promise<HTMLElement> {
        this.checkInitialized();
        logger.info(`[MockMeetingClient] Attaching screen share view for user ${userId}`);
        const div = document.createElement('div');
        div.style.backgroundColor = '#222';
        div.style.color = 'white';
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.justifyContent = 'center';
        div.innerText = `Screen Share of User ${userId}`;
        div.style.width = '100%';
        div.style.height = '100%';
        return Promise.resolve(div);
    }

    async detachScreenShareView(userId: number): Promise<HTMLElement> {
        this.checkInitialized();
        logger.info(`[MockMeetingClient] Detaching screen share view for user ${userId}`);
        return Promise.resolve(document.createElement('div'));
    }

    // Video Element Management
    async attachVideo(userId: number, quality: number): Promise<HTMLElement> {
        // logger.info(`[MockMeetingClient] Attaching video for user ${userId} (Quality: ${quality})`);
        const div = document.createElement('div');
        div.className = 'mock-video-element';
        div.style.backgroundColor = this._getColorForUser(userId);
        div.style.width = '100%';
        div.style.height = '100%';
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.justifyContent = 'center';
        div.style.color = 'white';
        div.style.fontSize = '1.5rem';
        div.innerText = this._users.get(userId)?.name || `User ${userId}`;
        return Promise.resolve(div);
    }

    async detachVideo(userId: number): Promise<void> {
        // logger.info(`[MockMeetingClient] Detaching video for user ${userId}`);
        return Promise.resolve();
    }

    // Device Management
    async getMicrophones(): Promise<MeetingMediaDeviceInfo[]> {
        return [
            { deviceId: "default", label: "Default Microphone" },
            { deviceId: "mic-1", label: "Built-in Microphone" },
            { deviceId: "mic-2", label: "Headset Microphone" },
        ];
    }

    async getCameras(): Promise<MeetingMediaDeviceInfo[]> {
        return [
            { deviceId: "default", label: "Default Camera" },
            { deviceId: "cam-1", label: "FaceTime HD Camera" },
        ];
    }

    async getSpeakers(): Promise<MeetingMediaDeviceInfo[]> {
        return [
            { deviceId: "default", label: "Default Speaker" },
            { deviceId: "speaker-1", label: "Built-in Speakers" },
            { deviceId: "speaker-2", label: "Headset Earphones" },
        ];
    }

    async selectMicrophone(deviceId: string): Promise<void> {
        logger.info(`[MockMeetingClient] Selected microphone: ${deviceId}`);
        return Promise.resolve();
    }

    async selectCamera(deviceId: string): Promise<void> {
        logger.info(`[MockMeetingClient] Selected camera: ${deviceId}`);
        return Promise.resolve();
    }

    async selectSpeaker(deviceId: string): Promise<void> {
        logger.info(`[MockMeetingClient] Selected speaker: ${deviceId}`);
        return Promise.resolve();
    }

    // Event Handling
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

    // Helpers
    private checkInitialized() {
        if (!this.isInitialized) {
            throw new Error("MockMeetingClient is not initialized. Call initialize() before using other methods.");
        }
    }

    private _simulateDelay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    private _emit(event: string, payload: any) {
        const set = this._listeners.get(event);
        if (!set) return;
        set.forEach((cb) => {
            try { cb(payload); } catch (err) { logger.error('Event callback error', err); }
        });
    }

    private _emitUserUpdated(users: MeetingUser[]) {
        const payload: MeetingUserPropertiesPayload[] = users.map(u => ({
            id: u.id,
            name: u.name,
            sharerOn: u.sharerOn,
            isInFailover: u.isInFailover,
            isVideoOn: u.isVideoOn,
            isMicOn: u.isMicOn
        }));
        this._emit('users-updated', payload);
    }

    private _getColorForUser(userId: number): string {
        const colors = ['#1E88E5', '#43A047', '#E53935', '#FB8C00', '#8E24AA', '#00ACC1'];
        return colors[userId % colors.length];
    }

    // Simulation Helpers (for testing)
    simulateUserJoin(user: MeetingUser) {
        if (this._users.has(user.id)) return;
        this._users.set(user.id, user);
        this._emit('users-joined', [user]);
    }

    simulateUserLeave(userId: number) {
        const user = this._users.get(userId);
        if (!user) return;
        this._users.delete(userId);
        this._emit('users-left', [user]);
    }

    simulateUserUpdate(userId: number, update: Partial<MeetingUser>) {
        const user = this._users.get(userId);
        if (!user) return;
        Object.assign(user, update);
        this._emitUserUpdated([user]);
    }

    simulateActiveSpeaker(userId: number) {
        const user = this._users.get(userId);
        if (user) {
            const activeSpeaker: MeetingActiveSpeaker = {
                userId: userId,
            };
            this._emit('active-speaker', [activeSpeaker]);
        }
    }

    private _startActiveSpeakerSimulation() {
        if (this._activeSpeakerInterval) return;

        logger.info("[MockMeetingClient] Starting active speaker simulation...");

        this._activeSpeakerInterval = setInterval(() => {
            const userIds = Array.from(this._users.keys());
            if (userIds.length === 0) return;

            this._activeSpeakerIndex = (this._activeSpeakerIndex + 1) % userIds.length;
            const activeUserId = userIds[this._activeSpeakerIndex];

            this.simulateActiveSpeaker(activeUserId);

        }, 1000);
    }

    private _stopActiveSpeakerSimulation() {
        if (this._activeSpeakerInterval) {
            clearInterval(this._activeSpeakerInterval);
            this._activeSpeakerInterval = null;
            logger.info("[MockMeetingClient] Stopped active speaker simulation");
        }
    }
}