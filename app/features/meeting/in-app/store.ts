import { logger } from "@/core/utils/logger";
import { makeObservable, observable, action, computed, runInAction } from "mobx";
import { IN_APP_MINIMIZED_WIDTH, IN_APP_MINIMIZED_HEIGHT } from "../constants";

export enum DisplayMode {
    MINIMIZED = "minimized",
    MAXIMIZED = "maximized",
}

export class InAppMeetingStore {
    meetingLink: string | null = null;
    displayMode: DisplayMode = DisplayMode.MAXIMIZED;

    constructor() {
        makeObservable(this, {
            meetingLink: observable,
            displayMode: observable,
            isMinimized: computed,
            isMaximized: computed,
            isOpen: computed,
            minimize: action,
            maximize: action,
            toggleMaximize: action,
            close: action,
            joinMeeting: action,
        });
    }

    get isMinimized() {
        return this.displayMode === DisplayMode.MINIMIZED;
    }

    get isMaximized() {
        return this.displayMode === DisplayMode.MAXIMIZED;
    }

    get isOpen() {
        return this.meetingLink !== null;
    }

    joinMeeting({ meetingLink }: { meetingLink: string }) {
        logger.debug("joinMeeting", meetingLink);
        runInAction(() => {
            this.meetingLink = meetingLink;
            this.displayMode = DisplayMode.MAXIMIZED;
        });
    }

    minimize() {
        logger.debug(`minimize to ${IN_APP_MINIMIZED_WIDTH}×${IN_APP_MINIMIZED_HEIGHT}`);
        this.displayMode = DisplayMode.MINIMIZED;
    }

    maximize() {
        logger.debug("maximize to full screen");
        this.displayMode = DisplayMode.MAXIMIZED;
    }

    /** Toggle between MAXIMIZED and MINIMIZED */
    toggleMaximize() {
        if (this.isMaximized) {
            this.minimize();
        } else {
            this.maximize();
        }
    }

    close() {
        logger.debug("close meeting");
        runInAction(() => {
            this.meetingLink = null;
            this.displayMode = DisplayMode.MAXIMIZED;
        });
    }
}
