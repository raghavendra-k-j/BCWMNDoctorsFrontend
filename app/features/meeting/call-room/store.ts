import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { AttendeeRole, type MeetingToken } from "@/domain/appt/models/meeting-details";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { MeetingClient } from "../core";
import type { LocalParticipant } from "../models";
import { MeetingStore } from "../store";
import { MeetingZoneStore } from "../zone-store";
import { OpenedCallPanel } from "./models";
import type { MeetingParticipant } from "../core/modals";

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

    clientSetupState: DataState<void> = DataState.init();
    joinStatus: DataState<void> = DataState.init();

    openedPanel: OpenedCallPanel = OpenedCallPanel.NONE;

    _currentParticipant: MeetingParticipant | null = null;
    participants: MeetingParticipant[] = [];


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
        makeObservable(this, {
            clientSetupState: observable.ref,
            joinStatus: observable.ref,

            openedPanel: observable.ref,

            _currentParticipant: observable.ref,
            participants: observable.shallow,
        });
    }


    //#region Common Getters
    get t() {
        return this.meetingStore.t;
    }

    get meetingDetails() {
        return this.meetingStore.meetingDetails;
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
            const end = this.localParticipant.role === AttendeeRole.DOCTOR;
            logger.debug("Leaving meeting");
            await this.meetingClient.leave({ end: end });
            logger.debug("Left meeting successfully");
        }
        catch (error) {
            logger.error("Failed to leave meeting", error);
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
        await this.syncParticipants();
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


}