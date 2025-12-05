import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { isDocumentPiPSupported, openDocumentPiP, type PipHandle } from "@/ui/utils/document-pip";
import { makeObservable, observable, runInAction } from "mobx";
import type { CallRoomStore } from "./store";
import React from "react";

export class MiniPlayerStore {
    callRoomStore: CallRoomStore;
    togglePipState: DataState<void> = DataState.init();
    isInPipMode: boolean = false;
    callRoomViewRef = React.createRef<HTMLElement>();
    private pipHandle: PipHandle | null = null;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;
        makeObservable(this, {
            togglePipState: observable.ref,
            isInPipMode: observable
        });
    }

    get t() {
        return this.callRoomStore.t;
    }

    async togglePip() {
        if (!isDocumentPiPSupported()) {
            logger.warn("Document Picture-in-Picture is not supported.");
            return;
        }
        if (this.togglePipState.isLoading) {
            return;
        }
        try {
            runInAction(() => {
                this.togglePipState = DataState.loading();
            });
            if (this.isInPipMode) {
                await this.exitPip();
                runInAction(() => {
                    this.isInPipMode = false;
                    this.togglePipState = DataState.data(undefined);
                });
            } else {
                await this.enterPip();
                runInAction(() => {
                    this.isInPipMode = true;
                    this.togglePipState = DataState.data(undefined);
                });
            }
        } catch (error) {
            logger.error("Failed to toggle Document Picture-in-Picture mode.", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.togglePipState = DataState.error(appError);
            });
        }
    }

    private async enterPip() {
        if (this.callRoomViewRef.current == null) {
            throw new Error("Call room view reference is not set.");
        }
        this.pipHandle = await openDocumentPiP(this.callRoomViewRef.current, {
            width: 300,
            height: 200,
        });
        runInAction(() => {
            this.isInPipMode = true;
        });
    }

    private async exitPip() {
        if (this.pipHandle) {
            this.pipHandle.close();
            this.pipHandle = null;
        }
    }

    dispose() {
        if (this.pipHandle) {
            this.pipHandle.close();
            this.pipHandle = null;
        }
    }
}
