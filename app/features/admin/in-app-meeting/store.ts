import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";

export class InAppMeetingStore {

    meetingLink: string | null = null;


    constructor() {
        makeObservable(this, {
            meetingLink: observable,
        });
    }

    joinMeeting({ meetingLink }: { meetingLink: string }) {
        logger.debug("joinMeeting", meetingLink);
        runInAction(() => {
            this.meetingLink = meetingLink;
        });
    }

}