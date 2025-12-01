import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import type { MeetingActiveSpeaker, MeetingUser, MeetingUserPropertiesPayload } from "./client/meeting-client";
import type { MeetingStore } from "./store";
import { CurrentMeetingState } from "./types";

export class MeetingSessionStore {

    parentStore: MeetingStore;

    joinState: DataState<void> = DataState.init();
    pinnedUserId: number | null = null;
    activeSpeakerIds: number[] = [];

    _isMeetingClientInitialized: boolean = false;
    _currentMeetingUser: MeetingUser | null = null;

    constructor({ parentStore }: { parentStore: MeetingStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            joinState: observable.ref,
            pinnedUserId: observable,
            activeSpeakerIds: observable.shallow,
        });
    }

    getCurrentMeetingUser(): MeetingUser {
        return this._currentMeetingUser!;
    }

    get currentMeetingUserId(): number {
        return this.getCurrentMeetingUser().id;
    }


    //region Zoom Client Intialization
    private async ensureMeetingClientInitialized(): Promise<void> {
        if (this._isMeetingClientInitialized) return;
        try {
            logger.debug("Initializing Meeting Client");
            await this.parentStore.meetingClient.initialize();
            logger.debug("Meeting Client initialized successfully");
            this.parentStore.addMeetingClientEventListeners();
            this._isMeetingClientInitialized = true;
        }
        catch (error) {
            logger.error("Failed to initialize Meeting Client", error);
            return;
        }
    }
    //endregion


    //region Join Meeting
    async joinMeeting() {
        runInAction(() => {
            this.joinState = DataState.loading();
        });
        await this.ensureMeetingClientInitialized();
        try {
            logger.debug("Joining meeting session:", this.parentStore.startOptions.meetingLink);
            await this.parentStore.meetingClient.join({
                sessionId: this.parentStore.meetingDetails.sessionId,
                sessionToken: this.parentStore.meetingDetails.sessionToken,
                userName: this.parentStore.meetingDetails.userName,
            });
            this._currentMeetingUser = await this.parentStore.meetingClient.getCurrentUser();
            logger.debug("Joined meeting session successfully");
            this.loadMeetingUsers();
        }
        catch (error) {
            logger.error("Failed to join meeting session", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.joinState = DataState.error(appError);
            });
            return;
        }

        runInAction(() => {
            this.joinState = DataState.data(undefined);
            this.parentStore.currentMeetingState = CurrentMeetingState.IN_SESSION;
        });
    }

    //endregion

    //region Leave Meeting
    async leaveMeeting({ endMeeting = false }: { endMeeting?: boolean } = {}) {
        try {
            logger.debug("Leaving meeting. End meeting:", endMeeting);

            // Close PiP window if active
            this.parentStore.mediaStore.closePiP();

            await this.parentStore.meetingClient.leave({ endMeeting: endMeeting });
            runInAction(() => {
                this.parentStore.currentMeetingState = CurrentMeetingState.POST_SESSION;
            });
            logger.debug("Left meeting successfully");
        }
        catch (error) {
            logger.error("Failed to leave meeting", error);
            return;
        }
    }
    //endregion



    async loadMeetingUsers() {
        const meetingUsers = await this.parentStore.meetingClient.getAllUsers();
        for (const user of meetingUsers) {
            if (user.sharerOn) {
                logger.debug(`User ${user.id} is sharing the screen`);
            }
        }
        runInAction(() => {
            this.parentStore.meetingUsers = meetingUsers;
        });
        logger.debug("Loaded meeting users successfully", meetingUsers);
    }


    //#region User Add/Removed Event Listeners
    onUsersJoined(users: Array<MeetingUser>) {
        logger.debug("Users joined event received", users);
        this.loadMeetingUsers();
    }

    onUsersLeft(users: Array<MeetingUser>) {
        logger.debug("Users left event received", users);
        this.loadMeetingUsers();
    }

    onUsersUpdated(users: Array<MeetingUserPropertiesPayload>) {
        logger.debug("Users updated event received", users);
        this.loadMeetingUsers();
    }
    //#endregion

    //region Pin User
    setPinnedUser(userId: number | null) {
        runInAction(() => {
            this.pinnedUserId = userId;
        });
    }
    //endregion


    //#region Active Speaker
    async onActiveSpeakerChange(payload: MeetingActiveSpeaker[]) {
        logger.debug("Active speaker change", payload);
        runInAction(() => {
            this.activeSpeakerIds = payload.map(speaker => speaker.userId);
        });
    }
    //#endregion


}