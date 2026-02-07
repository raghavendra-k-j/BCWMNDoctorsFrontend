
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { ActiveMeetingInfo } from "@/domain/appt/models/meeting-details";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { getActiveMeeting } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";

export class ActiveMeetingStore {

    dataState: DataState<void> = DataState.init();
    private _activeMeetingInfo: ActiveMeetingInfo | null = null;
    private _apptDetails: ApptDetails | null = null;

    constructor() {
        makeObservable<this, "_activeMeetingInfo" | "_apptDetails">(this, {
            dataState: observable.ref,
            _activeMeetingInfo: observable.ref,
            _apptDetails: observable.ref,
            optActiveMeeting: computed,
            activeMeeting: computed,
            optApptDetails: computed,
            apptDetails: computed,
        });
    }

    mount() {
        if (this.dataState.isInit) {
            this.loadActiveMeeting();
        }
    }

    unmount() {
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
        }
        catch (e) {
            logger.error("Failed to load active meeting", e);
            const appError = toAppError(e);
            runInAction(() => {
                this.dataState = DataState.error(appError);
            });
        }
    }

    get optActiveMeeting(): ActiveMeetingInfo | null {
        return this._activeMeetingInfo;
    }

    get activeMeeting(): ActiveMeetingInfo {
        if (this._activeMeetingInfo == null) {
            throw new Error("Active meeting not found");
        }
        return this._activeMeetingInfo;
    }

    get optApptDetails(): ApptDetails | null {
        return this._apptDetails;
    }

    get apptDetails(): ApptDetails {
        if (this._apptDetails == null) {
            throw new Error("Appt details not found");
        }
        return this._apptDetails;
    }

}