import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MediaDeviceInfo } from "./core/modals";
import { getCameraPermissionState, getMicrophonePermissionState, requestCameraMicrophonePermission, requestCameraPermission, requestMicrophonePermission } from "./core/permission-utils";
import { getFirstTimePermissionModalShown, setFirstTimePermissionModalShown } from "./core/local-prefs";
import { ActivePermissionModal, CallPhase } from "./models";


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
    //#endregion

    //#region Private Helpers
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

    private closePermissionModal() {
        runInAction(() => {
            this.activePermissionModal = null;
        });
    }

    private async handlePermissionModal(
        type: 'camera' | 'microphone',
        getCurrentState: () => Promise<PermissionState>,
        modalType: ActivePermissionModal
    ) {
        const currentState = await getCurrentState();
        if (currentState === 'granted') {
            this.updatePermissionStates(
                type === 'camera' ? currentState : undefined,
                type === 'microphone' ? currentState : undefined
            );
            return;
        }

        if (currentState === 'denied' || currentState === 'prompt') {
            runInAction(() => {
                this.activePermissionModal = modalType;
            });
        }
    }
    //#endregion

    //#region Initialization
    async initialize() {
        try {
            runInAction(() => {
                this.initState = DataState.loading();
            });
            const cameraPermission = await getCameraPermissionState();
            const microphonePermission = await getMicrophonePermissionState();
            this.updatePermissionStates(cameraPermission, microphonePermission);
            runInAction(() => {
                this.initState = DataState.data(undefined);
            });
            this.maybeShowFirstTimePermissionModal(cameraPermission, microphonePermission);
        }
        catch (error) {
            logger.error("Error initialization meeting zone", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
            });
        }
    }

    async syncPermissionStates() {
        const [camera, microphone] = await Promise.all([
            getCameraPermissionState(),
            getMicrophonePermissionState()
        ]);
        this.updatePermissionStates(camera, microphone);
    }
    
    private async maybeShowFirstTimePermissionModal(cameraPermission: PermissionState, microphonePermission: PermissionState) {
        if (getFirstTimePermissionModalShown()) return;
        if (cameraPermission !== 'granted' || microphonePermission !== 'granted') {
            // either camera or microphone or both are not granted
            runInAction(() => {
                if (cameraPermission !== 'granted' && microphonePermission !== 'granted') {
                    // both are not granted
                    this.activePermissionModal = ActivePermissionModal.CAMERA_MICROPHONE;
                }
                else if (cameraPermission !== 'granted') {
                    // camera is not granted
                    this.activePermissionModal = ActivePermissionModal.CAMERA;
                }
                else if (microphonePermission !== 'granted') {
                    // microphone is not granted
                    this.activePermissionModal = ActivePermissionModal.MICROPHONE;
                }
            });
            setFirstTimePermissionModalShown(true);
        }
    }
    //#endregion

    //#region Permission Modals
    async showCameraPermissionModal() {
        await this.handlePermissionModal(
            'camera',
            getCameraPermissionState,
            ActivePermissionModal.CAMERA
        );
    }

    async showMicPermissionModal() {
        await this.handlePermissionModal(
            'microphone',
            getMicrophonePermissionState,
            ActivePermissionModal.MICROPHONE
        );
    }
    //#endregion

    //#region Permission Handlers
    async allowMicrophonePermission() {
        const state = await requestMicrophonePermission();
        this.updatePermissionStates(undefined, state);
        this.closePermissionModal();
    }

    async allowCameraPermission() {
        const state = await requestCameraPermission();
        this.updatePermissionStates(state, undefined);
        this.closePermissionModal();
    }

    async allowCameraAndMicPermission() {
        const { camera, microphone } = await requestCameraMicrophonePermission();
        this.updatePermissionStates(camera, microphone);
        this.closePermissionModal();
    }
    //#endregion
}
