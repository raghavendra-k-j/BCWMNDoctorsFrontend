import { makeObservable, observable, runInAction } from "mobx";
import {
    getCameraPermissionState,
    getMicrophonePermissionState,
    requestCameraMicrophonePermission,
    requestCameraPermission,
    requestMicrophonePermission
} from "./core/permission-utils";
import { ActivePermissionModal } from "./models";
import type { DeviceStore } from "./device-store";

/**
 * PermissionStore manages camera and microphone permission states.
 * 
 * Responsibilities:
 * - Tracks permission states for camera and microphone
 * - Handles permission requests
 * - Manages permission denial modals
 */
export class PermissionStore {

    deviceStore: DeviceStore;

    // Permission States
    private _cameraPermissionState: PermissionState | null = null;
    private _microphonePermissionState: PermissionState | null = null;

    // UI State
    activePermissionModal: ActivePermissionModal | null = null;

    constructor({ deviceStore }: { deviceStore: DeviceStore }) {
        this.deviceStore = deviceStore;

        makeObservable<
            PermissionStore,
            "_cameraPermissionState" | "_microphonePermissionState"
        >(this, {
            _cameraPermissionState: observable,
            _microphonePermissionState: observable,
            activePermissionModal: observable.ref,
        });
    }

    //#region Getters
    get cameraPermissionState(): PermissionState {
        return this._cameraPermissionState!;
    }

    get microphonePermissionState(): PermissionState {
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

    //#region Permission Modal
    setShowPermissionModel(type: 'camera_denied' | 'microphone_denied' | 'camera_microphone' | null): void {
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
                default:
                    this.activePermissionModal = null;
            }
        });
    }

    maybeShowPermissionModal(): void {
        // Show the modal if both are in prompt state
        if (this.cameraPermissionState === 'prompt' && this.microphonePermissionState === 'prompt') {
            this.setShowPermissionModel('camera_microphone');
        }
    }
    //#endregion

    //#region Sync Permission States
    /**
     * Updates the permission states and syncs the devices.
     */
    private updatePermissionStates(camera?: PermissionState, microphone?: PermissionState): void {
        runInAction(() => {
            if (camera !== undefined) {
                this._cameraPermissionState = camera;
            }
            if (microphone !== undefined) {
                this._microphonePermissionState = microphone;
            }
        });
        this.deviceStore.syncDevices();
    }

    /**
     * Syncs the permission states from the browser.
     */
    async syncPermissionStates(): Promise<void> {
        const [camera, microphone] = await Promise.all([
            getCameraPermissionState(),
            getMicrophonePermissionState()
        ]);
        this.updatePermissionStates(camera, microphone);
    }
    //#endregion

    //#region Permission Helpers
    async shouldContinueCameraToggle(): Promise<boolean> {
        if (!this.isCameraPermissionGranted) {
            return await this.requestCameraPermission();
        }
        return true;
    }

    async shouldContinueMicrophoneToggle(): Promise<boolean> {
        if (!this.isMicrophonePermissionGranted) {
            return await this.requestMicrophonePermission();
        }
        return true;
    }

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
            this.setShowPermissionModel(options.deniedModalType);
            return false;
        }
        const newState = await options.requestFn();
        options.updateFn(newState);
        if (newState === 'denied') {
            this.setShowPermissionModel(options.deniedModalType);
            return false;
        }
        return newState === 'granted';
    }

    async requestCameraAndMicPermission(): Promise<{ camera: boolean; microphone: boolean }> {
        this.setShowPermissionModel(null);
        this.syncPermissionStates();
        if (this.isCameraMicrophonePermissionGranted) {
            return { camera: true, microphone: true };
        }
        const { camera, microphone } = await requestCameraMicrophonePermission();
        this.updatePermissionStates(camera, microphone);
        return { camera: camera === 'granted', microphone: microphone === 'granted' };
    }

    redirectToBrowserSettingsHelp(): void {
        window.open("https://support.google.com/chrome/answer/2693767?hl=en", "_blank");
    }
    //#endregion
}
