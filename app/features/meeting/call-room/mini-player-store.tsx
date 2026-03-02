import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { isDocumentPiPSupported, openDocumentPiP, setupPipEventForwarding } from "@/ui/utils/document-pip";
import { makeObservable, observable, runInAction } from "mobx";
import type { CallRoomStore } from "./store";

export class MiniPlayerStore {

    callRoomStore: CallRoomStore;
    togglePipState: DataState<void> = DataState.init();
    isInPipMode: boolean = false;
    pipWindow: Window | null = null;
    isPipNotSupportedModalShown: boolean = false;

    /**
     * DOM Transfer fields:
     * - contentElement: the wrapper div around CallRoomInner, set by the view via useEffect
     * - placeholder: a stub div inserted in the main document when content is moved to PiP
     */
    private contentElement: HTMLElement | null = null;
    private placeholder: HTMLElement | null = null;
    private eventForwardingCleanup: (() => void) | null = null;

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

    /**
     * Register the content DOM element that will be transferred to the PiP window.
     * Called by the view component via useEffect with the wrapper div's ref.
     */
    setContentElement(element: HTMLElement | null) {
        this.contentElement = element;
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
                this.exitPip();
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
        pipWindow.addEventListener("pagehide", this.onPipWindowPageHide);

        // DOM Transfer: Move content element from main window to PiP window
        if (this.contentElement) {
            // Insert a placeholder where the content was
            const placeholder = document.createElement("div");
            this.contentElement.parentNode?.insertBefore(placeholder, this.contentElement);
            this.placeholder = placeholder;

            // Adapt styles for the PiP window (fill the entire PiP viewport)
            this.contentElement.classList.remove("contents");
            this.contentElement.classList.add("w-full", "h-full");

            // Move the content to the PiP window — preserves Zoom SDK video-player bindings
            pipWindow.document.body.appendChild(this.contentElement);

            // Set up event forwarding so React onClick/onPointerDown/etc. handlers
            // work on the DOM-transferred elements in the PiP window
            this.eventForwardingCleanup = setupPipEventForwarding(pipWindow);
        }

        runInAction(() => {
            this.pipWindow = pipWindow;
            this.isInPipMode = true;
        });
    }
    //#endregion

    //#region Exit PiP
    private exitPip() {
        // Guard against double-exit (e.g. pagehide + toggle racing)
        if (!this.isInPipMode) return;

        // Clean up event forwarding
        if (this.eventForwardingCleanup) {
            this.eventForwardingCleanup();
            this.eventForwardingCleanup = null;
        }

        // DOM Transfer: Move content element back from PiP window to main window
        if (this.contentElement && this.placeholder?.parentNode) {
            // Restore styles for the main window layout
            this.contentElement.classList.remove("w-full", "h-full");
            this.contentElement.classList.add("contents");

            // Replace the placeholder with the original content
            this.placeholder.parentNode.replaceChild(this.contentElement, this.placeholder);
            this.placeholder = null;
        }

        if (this.pipWindow) {
            try {
                this.pipWindow.removeEventListener("pagehide", this.onPipWindowPageHide);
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

    /** Handler for when user manually closes the PiP window. Arrow function for stable `this`. */
    private onPipWindowPageHide = () => {
        this.exitPip();
    };
}
