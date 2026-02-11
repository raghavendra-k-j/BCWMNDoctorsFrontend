import { makeObservable, observable, runInAction } from "mobx";
import { OpenedCallPanel } from "./models";

/**
 * CallLayoutStore manages purely UI-related layout state.
 * 
 * Responsibilities:
 * - Tracks which panel is currently open (participants, chat, settings, info)
 * - Handles panel toggle logic
 * 
 * This is purely UI logic that often triggers re-renders of the main layout,
 * which shouldn't happen just because a participant joined or a message arrived.
 */
export class CallLayoutStore {

    /** Currently opened panel, or NONE if no panel is open */
    openedPanel: OpenedCallPanel = OpenedCallPanel.NONE;

    constructor() {
        makeObservable(this, {
            openedPanel: observable.ref,
        });
    }

    //#region Panel Toggle
    /**
     * Toggles a panel open/closed.
     * If the panel is already open, it closes it.
     * If a different panel is open, it switches to the new panel.
     */
    togglePanel(panel: OpenedCallPanel): void {
        runInAction(() => {
            if (this.openedPanel === panel) {
                this.openedPanel = OpenedCallPanel.NONE;
            } else {
                this.openedPanel = panel;
            }
        });
    }

    /**
     * Checks if a specific panel is currently open.
     */
    isPanelOpen(panel: OpenedCallPanel): boolean {
        return this.openedPanel === panel;
    }

    /**
     * Closes any open panel.
     */
    closePanel(): void {
        runInAction(() => {
            this.openedPanel = OpenedCallPanel.NONE;
        });
    }
    //#endregion
}
