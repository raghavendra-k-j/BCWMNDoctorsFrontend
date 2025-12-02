import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { formatFullName } from "@/core/utils/name";
import { MeetingLinkType } from "@/domain/appt/models/meeting-details";
import { generateMeetingToken } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import type { MeetingActiveSpeaker, MeetingUser, MeetingUserPropertiesPayload } from "./client/meeting-client";
import type { MeetingStore } from "./store";
import { CurrentMeetingState } from "./types";

export class MeetingSessionStore {

    parentStore: MeetingStore;

    _isMeetingClientInitialized: boolean = false;
    joinState: DataState<void> = DataState.init();

    meetingUsers: MeetingUser[] = [];
    _currentMeetingUser: MeetingUser | null = null;
    pinnedMeetingUserId: number | null = null;
    activeSpeakerIds: number[] = [];



    constructor({ parentStore }: { parentStore: MeetingStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            joinState: observable.ref,
            meetingUsers: observable.shallow,
            _currentMeetingUser: observable.ref,
            pinnedMeetingUserId: observable,
            activeSpeakerIds: observable.shallow,
            currentMeetingUser: computed,
            currentMeetingUserId: computed,
        });
    }

    get currentMeetingUser(): MeetingUser {
        return this._currentMeetingUser!;
    }

    get currentMeetingUserId(): number {
        return this.currentMeetingUser.id;
    }

    get meetingClient() {
        return this.parentStore.meetingClient;
    }

    //region Zoom Client Intialization
    private async ensureMeetingClientInitialized(): Promise<void> {
        if (this._isMeetingClientInitialized) return;
        try {
            logger.debug("Initializing Meeting Client");
            await this.meetingClient.initialize();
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
        try {
            logger.debug("Joining meeting session:", this.parentStore.meetingLink);
            runInAction(() => {
                this.joinState = DataState.loading();
            });

            await this.ensureMeetingClientInitialized();
            const meetingDetails = this.parentStore.meetingDetails;
            const doctorInfo = meetingDetails.doctorInfo;
            const patientInfo = meetingDetails.patientInfo;
            const meetingToken = (await generateMeetingToken(this.parentStore.meetingLink)).getOrThrow();
            let userName: string;
            if (meetingDetails.linkType == MeetingLinkType.HOST) {
                userName = formatFullName(doctorInfo.firstName, doctorInfo.lastName);
            }
            else {
                userName = patientInfo.name;
            }
            await this.meetingClient.join({
                sessionId: meetingToken.sessionId,
                sessionToken: meetingToken.token,
                userName: userName
            });
            this._currentMeetingUser = await this.parentStore.meetingClient.getCurrentUser();

            logger.debug("Joined meeting session successfully");
            runInAction(() => {
                this.joinState = DataState.data(undefined);
                this.parentStore.currentMeetingState = CurrentMeetingState.IN_SESSION;
            });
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


    }

    //endregion

    //region Leave Meeting
    async leaveMeeting() {
        const meetingDetails = this.parentStore.meetingDetails;
        const endMeeting = meetingDetails.linkType == MeetingLinkType.HOST;
        try {
            logger.debug("Leaving meeting. End meeting:", endMeeting);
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



    //#region Meeting Users
    async loadMeetingUsers() {
        const meetingUsers = await this.meetingClient.getAllUsers();
        runInAction(() => {
            this.meetingUsers = meetingUsers;
        });
        logger.debug("Loaded meeting users", this.meetingUsers);
    }
    //#endregion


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
        logger.debug("Pinned user changed", userId);
        runInAction(() => {
            this.pinnedMeetingUserId = userId;
        });
    }
    //endregion


    //#region Active Speaker
    async updateActiveSpeakers(payload: MeetingActiveSpeaker[]) {
        logger.debug("Active speaker change", payload);
        runInAction(() => {
            this.activeSpeakerIds = payload.map(speaker => speaker.userId);
        });
    }
    //#endregion


}