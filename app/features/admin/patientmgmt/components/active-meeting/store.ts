import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { ActiveMeetingInfo } from "@/domain/appt/models/meeting-details";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { getActiveMeeting } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//#region Context and Hooks
//Code Review: COMPLETED
export const ActiveMeetingContext = createContext<ActiveMeetingStore | null>(null);
export function useActiveMeetingStore() {
    const context = useContext(ActiveMeetingContext);
    if (!context) {
        throw new Error("useActiveMeetingStore must be used within an ActiveMeetingProvider");
    }
    return context;
}
//#endregion

//#region Store
//Code Review: COMPLETED
export class ActiveMeetingStore {
    dataState: DataState<void> = DataState.init();
    private _activeMeetingInfo: ActiveMeetingInfo | null = null;
    private _apptDetails: ApptDetails | null = null;

    constructor() {
        makeObservable<ActiveMeetingStore, "_activeMeetingInfo" | "_apptDetails">(this, {
            dataState: observable.ref,
            _activeMeetingInfo: observable.ref,
            _apptDetails: observable.ref,
        });
    }

    mount() {
        if (this.dataState.isInit) {
            this.loadActiveMeeting();
        }
    }

    unmount() {
        // Cleanup if needed in the future
    }

    async loadActiveMeeting() {
        try {
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            const activeMeeting = (await getActiveMeeting()).getOrThrow();
            if (activeMeeting != null) {
                const apptDetails = (await getApptDetails(activeMeeting.apptId)).getOrThrow();
                runInAction(() => {
                    this._activeMeetingInfo = activeMeeting;
                    this._apptDetails = apptDetails;
                    this.dataState = DataState.data(undefined);
                });
            }
            else {
                runInAction(() => {
                    this._activeMeetingInfo = null;
                    this._apptDetails = null;
                    this.dataState = DataState.data(undefined);
                });
            }
        } catch (e) {
            logger.error("Failed to load active meeting", e);
            const appError = toAppError(e);
            runInAction(() => {
                this.dataState = DataState.error(appError);
            });
        }
    }

    get optActiveMeetingInfo(): ActiveMeetingInfo | null {
        return this._activeMeetingInfo;
    }

    get activeMeetingInfo(): ActiveMeetingInfo {
        if (this._activeMeetingInfo == null) {
            throw new Error("Active meeting info not found");
        }
        return this._activeMeetingInfo;
    }

    get optApptDetails(): ApptDetails | null {
        return this._apptDetails;
    }

    get apptDetails(): ApptDetails {
        if (this._apptDetails == null) {
            throw new Error("Appointment details not found");
        }
        return this._apptDetails;
    }

    get hasNoVisitAppt(): boolean {
        if (this._apptDetails == null) return false;
        return this._apptDetails.visitInfo == null;
    }

    get optNoVisitAppt(): ApptDetails | null {
        if (this._apptDetails == null) return null;
        return this._apptDetails.visitInfo == null ? this._apptDetails : null;
    }

}