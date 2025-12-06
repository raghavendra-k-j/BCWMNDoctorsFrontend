import { action, computed, makeObservable, observable } from "mobx";

/**
 * Meeting display mode
 * - FULL: Full screen modal view
 * - MINIMIZED: Small floating window in corner
 * - HIDDEN: Meeting active but UI hidden (audio/video continues)
 */
export enum MeetingDisplayMode {
    FULL = "full",
    MINIMIZED = "minimized",
    HIDDEN = "hidden",
}

/**
 * Meeting state
 */
export interface MeetingState {
    /** The meeting link identifier */
    meetingLink: string;
    /** Display mode of the meeting */
    displayMode: MeetingDisplayMode;
    /** Timestamp when meeting was joined */
    joinedAt: Date;
}

/**
 * InAppMeetingStore - Manages in-app meeting state globally
 * 
 * This store allows any component in the admin shell to:
 * - Join a meeting (opens full screen modal)
 * - Minimize the meeting (shows floating window)
 * - Maximize the meeting (returns to full screen)
 * - Leave/end the meeting
 * 
 * @example
 * ```tsx
 * const inAppMeetingStore = useInAppMeetingStore();
 * 
 * // Join a meeting
 * inAppMeetingStore.joinMeeting("abc123");
 * 
 * // Minimize the meeting
 * inAppMeetingStore.minimize();
 * 
 * // Maximize (return to full screen)
 * inAppMeetingStore.maximize();
 * 
 * // Leave the meeting
 * inAppMeetingStore.leaveMeeting();
 * ```
 */
export class InAppMeetingStore {
    /** Current meeting state, null if no active meeting */
    _meetingState: MeetingState | null = null;

    constructor() {
        makeObservable(this, {
            _meetingState: observable.ref,
            joinMeeting: action,
            leaveMeeting: action,
            minimize: action,
            maximize: action,
            hide: action,
            setDisplayMode: action,
            // Computed
            isActive: computed,
            isFullScreen: computed,
            isMinimized: computed,
            isHidden: computed,
            meetingLink: computed,
            displayMode: computed,
            meetingState: computed,
        });
    }

    // #region Computed Properties

    /** Whether there's an active meeting */
    get isActive(): boolean {
        return this._meetingState !== null;
    }

    /** Whether the meeting is in full screen mode */
    get isFullScreen(): boolean {
        return this._meetingState?.displayMode === MeetingDisplayMode.FULL;
    }

    /** Whether the meeting is minimized */
    get isMinimized(): boolean {
        return this._meetingState?.displayMode === MeetingDisplayMode.MINIMIZED;
    }

    /** Whether the meeting UI is hidden */
    get isHidden(): boolean {
        return this._meetingState?.displayMode === MeetingDisplayMode.HIDDEN;
    }

    /** Current meeting link, or null if no active meeting */
    get meetingLink(): string | null {
        return this._meetingState?.meetingLink ?? null;
    }

    /** Current display mode, or null if no active meeting */
    get displayMode(): MeetingDisplayMode | null {
        return this._meetingState?.displayMode ?? null;
    }

    /** Current meeting state (readonly) */
    get meetingState(): MeetingState | null {
        return this._meetingState;
    }

    // #endregion

    // #region Actions

    /**
     * Join a meeting - opens the meeting in full screen mode
     * @param meetingLink The meeting link to join
     */
    joinMeeting(meetingLink: string): void {
        // If already in same meeting, just maximize
        if (this._meetingState?.meetingLink === meetingLink) {
            this.maximize();
            return;
        }

        // Leave current meeting if any
        if (this._meetingState) {
            this._meetingState = null;
        }

        // Join new meeting
        this._meetingState = {
            meetingLink,
            displayMode: MeetingDisplayMode.FULL,
            joinedAt: new Date(),
        };
    }

    /**
     * Leave the current meeting
     */
    leaveMeeting(): void {
        this._meetingState = null;
    }

    /**
     * Minimize the meeting to a floating window
     */
    minimize(): void {
        if (this._meetingState) {
            this._meetingState = {
                ...this._meetingState,
                displayMode: MeetingDisplayMode.MINIMIZED,
            };
        }
    }

    /**
     * Maximize the meeting to full screen
     */
    maximize(): void {
        if (this._meetingState) {
            this._meetingState = {
                ...this._meetingState,
                displayMode: MeetingDisplayMode.FULL,
            };
        }
    }

    /**
     * Hide the meeting UI (audio/video continues)
     */
    hide(): void {
        if (this._meetingState) {
            this._meetingState = {
                ...this._meetingState,
                displayMode: MeetingDisplayMode.HIDDEN,
            };
        }
    }

    /**
     * Set custom display mode
     */
    setDisplayMode(mode: MeetingDisplayMode): void {
        if (this._meetingState) {
            this._meetingState = {
                ...this._meetingState,
                displayMode: mode,
            };
        }
    }

    // #endregion
}
