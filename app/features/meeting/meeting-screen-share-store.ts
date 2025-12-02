import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import type { ActiveScreenShareChangePayload, MeetingActiveSpeaker, PeerScreenShareStateChangePayload } from "./client/meeting-client";
import type { MeetingStore } from "./store";

export class MeetingScreenShareStore {
    parentStore: MeetingStore;

    isScreenSharing: boolean = false;
    activeShareUserId: number | null = null;

    readonly localVideoElement: HTMLVideoElement;
    readonly localCanvasElement: HTMLCanvasElement;
    readonly remoteContainerElement: HTMLElement;

    constructor({ parentStore }: { parentStore: MeetingStore }) {
        this.parentStore = parentStore;

        this.localVideoElement = document.createElement('video');
        this.localVideoElement.autoplay = true;
        this.localVideoElement.playsInline = true;
        this.localVideoElement.muted = true;
        this.localVideoElement.style.width = '100%';
        this.localVideoElement.style.height = '100%';
        this.localVideoElement.style.objectFit = 'contain';

        this.localCanvasElement = document.createElement('canvas');
        this.localCanvasElement.style.width = '100%';
        this.localCanvasElement.style.height = '100%';

        this.remoteContainerElement = document.createElement('video-player-container');
        this.remoteContainerElement.style.width = '100%';
        this.remoteContainerElement.style.height = '100%';

        makeObservable(this, {
            isScreenSharing: observable.ref,
            activeShareUserId: observable.ref,
        });
    }

    get meetingClient() {
        return this.parentStore.meetingClient;
    }

    async toggleScreenShare(): Promise<void> {
        try {
            logger.debug("Toggling screen share, Current state:", this.isScreenSharing ? "Sharing" : "Not Sharing");

            if (this.isScreenSharing) {
                await this.meetingClient.stopScreenShare();
                this.clearScreenShareElements();
                runInAction(() => {
                    this.isScreenSharing = false;
                });
            } else {
                let screenShareElement: HTMLVideoElement | HTMLCanvasElement;
                if (this.meetingClient.isScreenSharingWithVideoElement()) {
                    screenShareElement = this.localVideoElement;
                } else {
                    screenShareElement = this.localCanvasElement;
                }
                await this.meetingClient.startScreenShare(screenShareElement);
                runInAction(() => {
                    this.isScreenSharing = true;
                });
            }
            logger.debug("Toggled screen share. New state:", this.isScreenSharing ? "Sharing" : "Not Sharing");
        } catch (error) {
            logger.error("Failed to toggle screen share", error);
        }
    }

    private clearScreenShareElements() {
        this.localVideoElement.pause();
        this.localVideoElement.srcObject = null;
        this.localVideoElement.load();

        const ctx = this.localCanvasElement.getContext('2d');
        if (ctx) {
            ctx.clearRect(0, 0, this.localCanvasElement.width, this.localCanvasElement.height);
        }
    }

    async onActiveScreenShareChange(payload: ActiveScreenShareChangePayload) {
        logger.debug("Active share change", payload);
        const { state, userId } = payload;

        if (state === "Active" && this.activeShareUserId !== userId) {
            if (this.activeShareUserId !== null) {
                await this.detachOtherUserShare(this.activeShareUserId);
            }

            await this.attachOtherUserShare(userId);
            runInAction(() => {
                this.activeShareUserId = userId;
            });
        } else if (state === "Inactive") {
            await this.detachOtherUserShare(userId);
            runInAction(() => {
                this.activeShareUserId = null;
            });
        }
    }

    onPassiveStopScreenShare() {
        logger.debug("Passively stop share event received");
        runInAction(() => {
            this.isScreenSharing = false;
        });
    }

    async onPeerScreenShareStateChange(payload: PeerScreenShareStateChangePayload) {
        logger.debug("Peer share state change", payload);
        const { action, userId } = payload;

        if (action === "Start") {
            await this.attachOtherUserShare(userId);
        } else if (action === "Stop") {
            await this.detachOtherUserShare(userId);
        }
    }

    async loadExistingScreenShares() {
        const users = await this.meetingClient.getAllUsers();
        for (const user of users) {
            if (user.sharerOn && user.id !== this.parentStore.sessionStore.currentMeetingUserId) {
                await this.attachOtherUserShare(user.id);
            }
        }
    }

    private async attachOtherUserShare(userId: number) {
        try {
            const element = await this.meetingClient.attachScreenShareView(userId);
            this.remoteContainerElement.innerHTML = '';
            this.remoteContainerElement.appendChild(element);
            logger.debug(`Attached share view for user ${userId}`);
        } catch (error) {
            logger.error(`Failed to attach share view for user ${userId}`, error);
        }
    }

    private async detachOtherUserShare(userId: number) {
        try {
            const element = await this.meetingClient.detachScreenShareView(userId);
            if (Array.isArray(element)) {
                element.forEach(el => el.remove());
            } else {
                element.remove();
            }
            logger.debug(`Detached share view for user ${userId}`);
        } catch (error) {
            logger.error(`Failed to detach share view for user ${userId}`, error);
        }
    }




}