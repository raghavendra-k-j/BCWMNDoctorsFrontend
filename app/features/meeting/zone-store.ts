import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MediaDeviceInfo } from "./core/modals";
import { getCameraPermissionState, getMicrophonePermissionState, requestCameraMicrophonePermission, requestCameraPermission, requestMicrophonePermission } from "./core/permission-utils";
import { ActivePermissionModal, CallPhase, type CallRoomParams } from "./models";
import type { MeetingToken } from "@/domain/appt/models/meeting-details";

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

    //#region Devices
    _cameraPermissionState: PermissionState | null = null;
    _microphonePermissionState: PermissionState | null = null;

    microphones: MediaDeviceInfo[] = [];
    speakers: MediaDeviceInfo[] = [];
    cameras: MediaDeviceInfo[] = [];

    _selectedMicrophoneId: string | null = null;
    _selectedSpeakerId: string | null = null;
    _selectedCameraId: string | null = null;

    activePermissionModal: ActivePermissionModal | null = null;

    callRoomParams: CallRoomParams | null = null;
    //#endregion

    initState: DataState<void> = DataState.init();

    constructor(t: TFunction) {
        this.t = t;
        makeObservable(this, {
            callPhase: observable.ref,

            _cameraPermissionState: observable,
            _microphonePermissionState: observable,

            microphones: observable.shallow,
            speakers: observable.shallow,
            cameras: observable.shallow,

            _selectedMicrophoneId: observable,
            _selectedSpeakerId: observable,
            _selectedCameraId: observable,

            activePermissionModal: observable.ref,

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

    get isCameraPermissionGranted(): boolean {
        return this._cameraPermissionState === "granted";
    }

    get isMicrophonePermissionGranted(): boolean {
        return this._microphonePermissionState === "granted";
    }

    get isCameraMicrophonePermissionGranted(): boolean {
        return this.isCameraPermissionGranted && this.isMicrophonePermissionGranted;
    }

    get isCameraAndMicrophonePermissionDenied(): boolean {
        return this._cameraPermissionState === "denied" && this._microphonePermissionState === "denied";
    }
    //#endregion

    //#region Initialization
    async initialize() {
        try {
            runInAction(() => {
                this.initState = DataState.loading();
            });
            await this.syncPermissionStates();
            runInAction(() => {
                this.initState = DataState.data(undefined);
            });
            this.maybeShowPermissionModal();
        }
        catch (error) {
            logger.error("Error initialization meeting zone", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Permisson Modal Management
    public closePermissionModal() {
        runInAction(() => {
            this.activePermissionModal = null;
        });
    }

    public showPermissionModal(type: 'camera_denied' | 'microphone_denied' | 'camera_microphone') {
        runInAction(() => {
            switch (type) {
                case 'camera_denied':
                    this.activePermissionModal = ActivePermissionModal.CAMERA_DENIED;
                    break;
                case 'microphone_denied':
                    this.activePermissionModal = ActivePermissionModal.MICROPHONE_DENIED;
                    break;
                case 'camera_microphone':
                    this.activePermissionModal = ActivePermissionModal.CAMERA_MICROPHONE;
                    break;
            }
        });
    }

    private maybeShowPermissionModal() {
        if (this.cameraPermissionState === 'prompt' && this.microphonePermissionState === 'prompt') {
            // If both are prompt, show the modal
            this.showPermissionModal('camera_microphone');
        }
    }

    //#endregion



    //#region Permission State Management
    private updatePermissionStates(camera?: PermissionState, microphone?: PermissionState) {
        runInAction(() => {
            if (camera !== undefined) {
                this._cameraPermissionState = camera;
            }
            if (microphone !== undefined) {
                this._microphonePermissionState = microphone;
            }
        });
    }

    async syncPermissionStates() {
        const [camera, microphone] = await Promise.all([
            getCameraPermissionState(),
            getMicrophonePermissionState()
        ]);
        this.updatePermissionStates(camera, microphone);
    }
    //#endregion


    public async shouldContinueCameraToggle(): Promise<boolean> {
        if (!this.isCameraPermissionGranted) {
            return await this.requestCameraPermission();
        }
        return true;
    }

    public async shouldContinueMicrophoneToggle(): Promise<boolean> {
        if (!this.isMicrophonePermissionGranted) {
            return await this.requestMicrophonePermission();
        }
        return true;
    }



    //#region Permission Request Methods
    async requestCameraPermission(): Promise<boolean> {
        return this.requestPermission({
            permissionType: 'camera',
            deniedModalType: 'camera_denied',
            currentState: this.cameraPermissionState,
            requestFn: requestCameraPermission,
            updateFn: (state) => this.updatePermissionStates(state, undefined)
        });
    }

    async requestMicrophonePermission(): Promise<boolean> {
        return this.requestPermission({
            permissionType: 'microphone',
            deniedModalType: 'microphone_denied',
            currentState: this.microphonePermissionState,
            requestFn: requestMicrophonePermission,
            updateFn: (state) => this.updatePermissionStates(undefined, state)
        });
    }

    private async requestPermission(options: {
        permissionType: 'camera' | 'microphone';
        deniedModalType: 'camera_denied' | 'microphone_denied';
        currentState: string;
        requestFn: () => Promise<PermissionState>;
        updateFn: (state: PermissionState) => void;
    }): Promise<boolean> {
        this.syncPermissionStates();
        if (options.currentState === 'granted') {
            return true;
        }
        if (options.currentState === 'denied') {
            this.showPermissionModal(options.deniedModalType);
            return false;
        }
        const newState = await options.requestFn();
        options.updateFn(newState);
        if (newState === 'denied') {
            this.showPermissionModal(options.deniedModalType);
            return false;
        }
        return newState === 'granted';
    }
    //#endregion

    async requestCameraAndMicPermission(): Promise<{ camera: boolean; microphone: boolean }> {
        this.closePermissionModal();
        this.syncPermissionStates();
        if (this.isCameraMicrophonePermissionGranted) {
            return { camera: true, microphone: true };
        }
        const { camera, microphone } = await requestCameraMicrophonePermission();
        this.updatePermissionStates(camera, microphone);
        return { camera: camera === 'granted', microphone: microphone === 'granted' };
    }
    //#endregion


    redirectToBrowserSettingsHelp() {
        window.open("https://support.google.com/chrome/answer/2693767?hl=en", "_blank");
    }


    enterCallRoom(callRoomParams: CallRoomParams): void {
        runInAction(() => {
            this.callRoomParams = callRoomParams;
            this.callPhase = CallPhase.CALL_ROOM;
        });
    }

}
