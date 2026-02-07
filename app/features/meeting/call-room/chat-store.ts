import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import type { MeetingChatMessage } from "../core/modals";
import type { CallRoomStore } from "./store";

/**
 * ChatStore manages all chat-related state and operations.
 * 
 * Responsibilities:
 * - Holds the list of chat messages
 * - Handles syncing messages from the meeting client
 * - Provides methods to add new messages
 * 
 * This is an isolated feature that doesn't need to block
 * the rendering of the video grid or control bar.
 */
export class ChatStore {

    callRoomStore: CallRoomStore;

    /** List of all chat messages in the meeting */
    messages: MeetingChatMessage[] = [];

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            messages: observable.shallow,
        });
    }

    private get meetingClient() {
        return this.callRoomStore.meetingClient;
    }

    //#region Sync Messages
    /**
     * Fetches the message history from the meeting client
     * and updates the local state.
     */
    async syncMessages(): Promise<void> {
        try {
            logger.debug("Loading meeting messages...");
            const messages = await this.meetingClient.getMessageHistory();
            runInAction(() => {
                this.messages = messages;
            });
            logger.debug("Meeting messages loaded: " + messages.length);
        }
        catch (error) {
            logger.error("Failed to load meeting messages:", error);
            throw error;
        }
    }

    /**
     * Adds a new message to the local messages list.
     * Note: This is typically called after receiving a real-time event.
     */
    addMessage(msg: MeetingChatMessage): void {
        runInAction(() => {
            this.messages.push(msg);
        });
    }
    //#endregion
}
