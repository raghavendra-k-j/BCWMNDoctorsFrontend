import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { isDocumentPiPSupported, openDocumentPiP } from "@/ui/utils/document-pip";
import { makeObservable, observable, runInAction } from "mobx";
import type { CallRoomStore } from "./store";

export class MiniPlayerStore {

    callRoomStore: CallRoomStore;
    togglePipState: DataState<void> = DataState.init();
    isInPipMode: boolean = false;
    pipWindow: Window | null = null;
    isPipNotSupportedModalShown: boolean = false;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;
        makeObservable(this, {
            togglePipState: observable.ref,
            isInPipMode: observable,
            pipWindow: observable.ref,
            isPipNotSupportedModalShown: observable,
        });
    }

    get t() {
        return this.callRoomStore.t;
    }

    closePipNotSupportedModal() {
        runInAction(() => {
            this.isPipNotSupportedModalShown = false;
        });
    }

    //#region Toggle PiP Mode
    async togglePip() {
        if (!isDocumentPiPSupported()) {
            runInAction(() => {
                this.isPipNotSupportedModalShown = true;
            });
            return;
        }
        if (this.togglePipState.isLoading) return;

        try {
            runInAction(() => {
                this.togglePipState = DataState.loading();
            });
            if (this.isInPipMode) {
                await this.exitPip();
            } else {
                await this.enterPip();
            }
            runInAction(() => {
                this.togglePipState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to toggle Document Picture-in-Picture mode.", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.togglePipState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Enter PiP
    private async enterPip() {
        const pipWindow = await openDocumentPiP({ width: 360, height: 740 });
        pipWindow.addEventListener("pagehide", this.exitPip.bind(this));
        runInAction(() => {
            this.pipWindow = pipWindow;
            this.isInPipMode = true;
        });
    }
    //#endregion

    //#region Exit PiP
    private async exitPip() {
        if (this.pipWindow) {
            try {
                this.pipWindow.close();
            } catch (e) {
                logger.warn("Failed to close PiP window gracefully", e);
            }
        }
        runInAction(() => {
            this.isInPipMode = false;
            this.pipWindow = null;
        });
    }
    //#endregion
}
