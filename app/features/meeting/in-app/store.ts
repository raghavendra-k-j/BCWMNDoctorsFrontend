import { logger } from "@/core/utils/logger";
import { action, computed, makeObservable, observable, runInAction } from "mobx";

//#region Type Definitions
//Code Review: COMPLETED
export enum DisplayMode {
    MINIMIZED = "minimized",
    MAXIMIZED = "maximized",
}

export type JoinMeetingParams = {
    meetingLink: string;
    participantId: string;
    password: string;
};
//#endregion

//#region Class
//Code Review: COMPLETED
export class InAppMeetingStore {
    joinParams: JoinMeetingParams | null = null;
    displayMode: DisplayMode = DisplayMode.MAXIMIZED;
    hasNavigatedToPatientProfile: boolean = false;

    constructor() {
        makeObservable(this, {
            joinParams: observable,
            displayMode: observable,
            hasNavigatedToPatientProfile: observable,
            isMinimized: computed,
            isMaximized: computed,
            isOpen: computed,
            minimize: action,
            maximize: action,
            toggleMaximize: action,
            close: action,
            joinMeeting: action,
            markNavigatedToPatientProfile: action,
        });
    }

    mount() {
        logger.debug("Mounting InApp Meeting Store");
    }

    unmount() {
        logger.debug("Unmounting InApp Meeting Store");
    }


    //#region Computed Properties
    get isMinimized() {
        return this.displayMode === DisplayMode.MINIMIZED;
    }

    get isMaximized() {
        return this.displayMode === DisplayMode.MAXIMIZED;
    }

    get isOpen() {
        return !!this.joinParams;
    }
    //#endregion

    //#region Meeting Lifecycle
    joinMeeting({ meetingLink, participantId, password }: JoinMeetingParams) {
        logger.debug("Joining InApp Meeting");
        runInAction(() => {
            this.joinParams = { meetingLink, participantId, password };
            this.displayMode = DisplayMode.MAXIMIZED;
        });
    }

    close() {
        logger.debug("Closing InApp Meeting");
        runInAction(() => {
            this.joinParams = null;
            this.displayMode = DisplayMode.MAXIMIZED;
        });
    }
    //#endregion

    //#region Display Actions
    minimize() {
        logger.debug("Minimizing InApp Meeting");
        this.displayMode = DisplayMode.MINIMIZED;
    }

    maximize() {
        logger.debug("Maximizing InApp Meeting");
        this.displayMode = DisplayMode.MAXIMIZED;
    }

    toggleMaximize() {
        if (this.isMaximized) {
            this.minimize();
        } else {
            this.maximize();
        }
    }

    markNavigatedToPatientProfile() {
        this.hasNavigatedToPatientProfile = true;
    }
    //#endregion
}
