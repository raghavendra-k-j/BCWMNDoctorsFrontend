import type { JoinMeetingParams, MeetingClient, MeetingClientStream, MeetingUser } from "./meeting-client";

/**
 * Mock implementation of MeetingClient for testing/local development.
 * This client provides simple in-memory state and event emission for
 * the limited set of features used in the app: users, media stream, etc.
 */
export class MockMeetingClient implements MeetingClient {
    
    private _initialized = false;
    private _listeners: Map<string, Set<Function>> = new Map();

    private _users: MeetingUser[] = [];
    private _currentUser: MeetingUser | null = null;

    private _mediaStream: MeetingClientStream = {
        startVideo: async () => { /* noop */ },
        stopVideo: async () => { /* noop */ },
        startAudio: async () => { /* noop */ },
        stopAudio: async () => { /* noop */ },
    };

    // Timers used to auto add/remove users for testing
    private _timers: Array<ReturnType<typeof setTimeout>> = [];
    // Internal screen share state
    private _isScreenSharingWithVideoElement = false;

    async initialize(): Promise<void> {
        // Simulate a small async initialization for parity with real clients
        return new Promise((resolve) => {
            setTimeout(() => {
                this._initialized = true;
                resolve();
            }, 10);
        });
    }

    async join(params: JoinMeetingParams): Promise<void> {
        this._ensureInitialized();
        // Create a simple mock meeting user id based on timestamp (unique enough)
        const id = Date.now();
        const user: MeetingUser = { id, name: params.userName, sharerOn: false, isInFailover: false, isVideoOn: true, isMicOn: true };
        this._currentUser = user;
        this._users.push(user);
        // Emit "users-joined" event to listeners
        this._emit("users-joined", [user]);
        // Schedule some auto-join/leave behavior for testing
        this._clearTimers();
        this._scheduleAutoParticipants();
        return Promise.resolve();
    }

    async leave({ endMeeting }: { endMeeting: boolean }): Promise<void> {
        this._ensureInitialized();
        // Clear any pending auto participants when leaving
        this._clearTimers();
        if (!this._currentUser) return Promise.resolve();

        // Remove current user
        const user = this._currentUser;
        this._users = this._users.filter(u => u.id !== user.id);
        this._currentUser = null;

        // Emit "users-left" event
        this._emit("users-left", [user]);
        if (endMeeting) {
            // Optionally clear all users when meeting is ended
            this._users = [];
        }

        return Promise.resolve();
    }

    // Schedule automatic users to join/leave after a small delay to simulate real-world behavior
    private _scheduleAutoParticipants() {
        // Add several participants over a few seconds
        const joinDelays = [2000, 3000, 4000, 5000, 6000];
        joinDelays.forEach((delay, index) => {
            const t = setTimeout(() => {
                this.addMockUser(`AutoUser ${index + 1}`);
            }, delay);
            this._timers.push(t);
        });

        // Schedule a couple of leaves later to test 'users-left' events
        const removeDelays = [9000, 11000];
        removeDelays.forEach((delay) => {
            const t = setTimeout(() => {
                if (this._users.length > 1) {
                    // pick a non-current user to remove if possible
                    const candidate = this._users.find(u => this._currentUser ? u.id !== this._currentUser.id : true);
                    if (candidate) this.removeMockUser(candidate.id);
                }
            }, delay);
            this._timers.push(t);
        });
    }

    private _clearTimers() {
        this._timers.forEach((t) => clearTimeout(t as unknown as number));
        this._timers = [];
    }

    async getAllUsers(): Promise<MeetingUser[]> {
        this._ensureInitialized();
        // Return a shallow copy to avoid external mutation
        return Promise.resolve([...this._users]);
    }

    async getCurrentUser(): Promise<MeetingUser> {
        this._ensureInitialized();
        if (!this._currentUser) {
            // When current user isn't set, return a default mock
            const defaultUser: MeetingUser = { id: 0, name: "Guest", sharerOn: false, isInFailover: false, isVideoOn: true, isMicOn: true };
            return Promise.resolve(defaultUser);
        }
        return Promise.resolve(this._currentUser);
    }

    getMediaStream(): MeetingClientStream {
        this._ensureInitialized();
        return this._mediaStream;
    }

    // Event overloads
    on(event: "users-joined" | "users-left", callback: (users: Array<MeetingUser>) => void): void;
    on(event: "passively-stop-share", callback: () => void): void;
    on(event: "peer-share-state-change", callback: (payload: { action: "Start" | "Stop"; userId: number }) => void): void;
    on(event: "active-share-change", callback: (payload: { state: "Active" | "Inactive"; userId: number }) => void): void;
    on(event: string, callback: Function): void {
        const set = this._listeners.get(event) ?? new Set<Function>();
        set.add(callback);
        this._listeners.set(event, set);
    }

    off(event: "users-joined" | "users-left", callback: (users: Array<MeetingUser>) => void): void;
    off(event: "passively-stop-share", callback: () => void): void;
    off(event: "peer-share-state-change", callback: (payload: { action: "Start" | "Stop"; userId: number }) => void): void;
    off(event: "active-share-change", callback: (payload: { state: "Active" | "Inactive"; userId: number }) => void): void;
    off(event: string, callback: Function): void {
        const set = this._listeners.get(event);
        if (!set) return;
        set.delete(callback);
        if (set.size === 0) {
            this._listeners.delete(event);
        }
    }

    // Internal helper to emit events to registered listeners
    private _emit(event: string, payload: any) {
        const set = this._listeners.get(event);
        if (!set) return;
        set.forEach(cb => {
            try { cb(payload); } catch (_err) { /* swallow */ }
        });
    }

    // Simple helper methods for tests: add/remove a mock user
    addMockUser(name = "Participant") {
        const id = Date.now() + Math.floor(Math.random() * 1000);
        const user: MeetingUser = { id, name, sharerOn: false, isInFailover: false, isVideoOn: true, isMicOn: true };
        this._users.push(user);
        this._emit("users-joined", [user]);
    }

    removeMockUser(id: number) {
        const idx = this._users.findIndex(u => u.id === id);
        if (idx >= 0) {
            const [user] = this._users.splice(idx, 1);
            this._emit("users-left", [user]);
        }
    }

    private _ensureInitialized() {
        if (!this._initialized) {
            throw new Error("MockMeetingClient: not initialized. Call initialize() first.");
        }
    }


    startScreenShare(canvas: HTMLCanvasElement | HTMLVideoElement): Promise<void> {
        // Mark state based on element type
        this._isScreenSharingWithVideoElement = !!(canvas && (canvas as HTMLVideoElement).tagName === 'VIDEO');
        // Emit peer-share-state-change for current user
        if (this._currentUser) {
            this._emit('peer-share-state-change', { action: 'Start', userId: this._currentUser.id });
            this._emit('active-share-change', { state: 'Active', userId: this._currentUser.id });
        }
        // Simulate a passive stop-share after a short delay (useful for tests)
        const t = setTimeout(() => {
            // Emit passive stop event
            this._isScreenSharingWithVideoElement = false;
            this._emit('passively-stop-share', null);
            if (this._currentUser) {
                this._emit('peer-share-state-change', { action: 'Stop', userId: this._currentUser.id });
                this._emit('active-share-change', { state: 'Inactive', userId: this._currentUser.id });
            }
        }, 8000);
        this._timers.push(t);
        return Promise.resolve();
    }

    stopScreenShare(): Promise<void> {
        // Clear any pending passive stop timers and update state
        this._clearTimers();
        this._isScreenSharingWithVideoElement = false;
        // Emit events to notify listeners that the current user stopped sharing
        if (this._currentUser) {
            this._emit('peer-share-state-change', { action: 'Stop', userId: this._currentUser.id });
            this._emit('active-share-change', { state: 'Inactive', userId: this._currentUser.id });
        }
        return Promise.resolve();
    }

    isScreenSharingWithVideoElement(): boolean {
        return this._isScreenSharingWithVideoElement;
    }


}

export default MockMeetingClient;
