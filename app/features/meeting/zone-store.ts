import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MediaDeviceInfo } from "./core/modals";
import { getCameraPermissionState } from "./core/permission-utils";
import { CallPhase } from "./models";

export const MeetingZoneContext = createContext<MeetingZoneStore | null>(null);
export const useMeetingZone = () => {
    const store = useContext(MeetingZoneContext);
    if (!store) {
        throw new Error("useMeetingZone must be used within a MeetingZoneContext.Provider");
    }
    return store;
}

export class MeetingZoneStore {

    t: TFunction;

    callPhase: CallPhase = CallPhase.PRE_CALL;

    // Devices
    _cameraPermissionState: PermissionState | null = null;
    _microphonePermissionState: PermissionState | null = null;

    microphones: MediaDeviceInfo[] = [];
    speakers: MediaDeviceInfo[] = [];
    cameras: MediaDeviceInfo[] = [];
    _selectedMicrophoneId: string | null = null;
    _selectedSpeakerId: string | null = null;
    _selectedCameraId: string | null = null;

    initState: DataState<void> = DataState.init();

    constructor(t: TFunction) {
        this.t = t;
        makeObservable(this, {
            callPhase: observable.ref,

            // Devices
            _cameraPermissionState: observable,
            _microphonePermissionState: observable,
            microphones: observable.shallow,
            speakers: observable.shallow,
            cameras: observable.shallow,
            _selectedMicrophoneId: observable,
            _selectedSpeakerId: observable,
            _selectedCameraId: observable,

            initState: observable.ref,
        });
    }

    //#region Common Getters
    get cameraPermissionState() {
        return this._cameraPermissionState!;
    }

    get microphonePermissionState() {
        return this._microphonePermissionState!;
    }
    //#endregion

    async initialize() {
        try {
            runInAction(() => {
                this.initState = DataState.loading();
            });
            const cameraPermission = await getCameraPermissionState();
            const microphonePermission = await getCameraPermissionState();
            runInAction(() => {
                this._cameraPermissionState = cameraPermission;
                this._microphonePermissionState = microphonePermission;
                this.initState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Error initialization meeting zone", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
            });
        }
    }

}