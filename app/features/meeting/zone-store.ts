import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { getMediaDevicesByType } from "./core/media-devices";
import type { MediaDeviceInfo } from "./core/modals";
import { getCameraPermissionState, getMicrophonePermissionState, requestCameraMicrophonePermission, requestCameraPermission, requestMicrophonePermission } from "./core/permission-utils";
import { ActivePermissionModal, CallPhase, type CallRoomParams, type DeviceChangeCallback, type DeviceChangeEvent, type DeviceChangePayload } from "./models";
import { CALL_SOUND_FILES } from "./constants";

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

    //#region Device Change Listeners
    private _deviceChangeListeners: Map<DeviceChangeEvent, Set<DeviceChangeCallback>> = new Map();
    //#endregion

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
            isTestingSpeaker: observable,
        });
        navigator.mediaDevices.addEventListener('devicechange', this.syncDevices.bind(this));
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
            this.syncDevices();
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



    //#region Sync Devices
    async syncDevices() {
        const { microphones, speakers, cameras } = await getMediaDevicesByType();
        runInAction(() => {
            // Update lists
            this.microphones = microphones;
            this.speakers = speakers;
            this.cameras = cameras;

            // Auto-select valid devices using a helper
            this._selectedMicrophoneId = this._resolveValidDeviceId(microphones, this._selectedMicrophoneId);
            this._selectedSpeakerId = this._resolveValidDeviceId(speakers, this._selectedSpeakerId);
            this._selectedCameraId = this._resolveValidDeviceId(cameras, this._selectedCameraId);
        });
    }

    /**
     * Helper to ensure the selected ID is valid.
     * Returns:
     * 1. The current ID if it still exists in the list.
     * 2. The first device in the list if the current ID is invalid/null.
     * 3. Null if the list is empty.
     */
    private _resolveValidDeviceId(devices: MediaDeviceInfo[], currentId: string | null): string | null {
        if (devices.length === 0) return null;

        // If we have a selection and it's still in the list, keep it
        if (currentId && devices.some(d => d.deviceId === currentId)) {
            return currentId;
        }

        // Otherwise, default to the first available device
        return devices[0].deviceId;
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
        this.syncDevices();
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

    enterPostCall(): void {
        runInAction(() => {
            this.callPhase = CallPhase.POST_CALL;
        });
    }

    //#region Test Speaker
    playSound(url: string): void {
        const audio = new Audio(url);
        audio.play().catch((error) => {
            logger.error("Error playing audio", error);
        });
    }

    _testAudio: HTMLAudioElement | null = null;
    isTestingSpeaker: boolean = false;

    private _stopTestAudio() {
        if (this._testAudio) {
            this._testAudio.pause();
            this._testAudio.currentTime = 0;
            this._testAudio = null;
        }
        runInAction(() => {
            this.isTestingSpeaker = false;
        });
    }

    testSpeaker(): void {
        if (this.isTestingSpeaker) {
            this._stopTestAudio();
            return;
        }

        const audio = new Audio(CALL_SOUND_FILES.SOUND_TEST);

        // If a specific speaker is selected, try to set sinkId
        // Note: setSinkId is experimental/browser-specific
        if (this._selectedSpeakerId && (audio as any).setSinkId) {
            (audio as any).setSinkId(this._selectedSpeakerId).catch((err: any) => {
                logger.warn("Failed to set sinkId for test audio", err);
            });
        }

        this._testAudio = audio;

        audio.addEventListener('ended', () => {
            this._stopTestAudio();
        });

        audio.play().then(() => {
            runInAction(() => {
                this.isTestingSpeaker = true;
            });
        }).catch((error) => {
            logger.error("Error playing audio", error);
            this._stopTestAudio();
        });
    }
    //#endregion


    //#region Set Active Devices
    setSelectedMicrophone(deviceId: string) {
        runInAction(() => {
            this._selectedMicrophoneId = deviceId;
        });
        this._emit('microphone-change', { deviceId });
    }

    setSelectedSpeaker(deviceId: string) {
        runInAction(() => {
            this._selectedSpeakerId = deviceId;
        });
        this._emit('speaker-change', { deviceId });
    }

    setSelectedCamera(deviceId: string) {
        runInAction(() => {
            this._selectedCameraId = deviceId;
        });
        this._emit('camera-change', { deviceId });
    }
    //#endregion

    //#region Get Active Devices
    get selectedMicrophone(): MediaDeviceInfo | null {
        return this.microphones.find(mic => mic.deviceId === this._selectedMicrophoneId) || null;
    }

    get selectedSpeaker(): MediaDeviceInfo | null {
        return this.speakers.find(spk => spk.deviceId === this._selectedSpeakerId) || null;
    }

    get selectedCamera(): MediaDeviceInfo | null {
        return this.cameras.find(cam => cam.deviceId === this._selectedCameraId) || null;
    }
    //#endregion

    //#region Device Change Event System
    on<E extends DeviceChangeEvent>(event: E, callback: DeviceChangeCallback): () => void {
        const listeners = this._deviceChangeListeners.get(event) ?? new Set();
        listeners.add(callback);
        this._deviceChangeListeners.set(event, listeners);
        return () => this.off(event, callback);
    }

    off<E extends DeviceChangeEvent>(event: E, callback: DeviceChangeCallback): void {
        const listeners = this._deviceChangeListeners.get(event);
        if (!listeners) return;
        listeners.delete(callback);
        if (listeners.size === 0) {
            this._deviceChangeListeners.delete(event);
        }
    }

    private _emit<E extends DeviceChangeEvent>(event: E, payload: DeviceChangePayload): void {
        const listeners = this._deviceChangeListeners.get(event);
        if (!listeners) return;
        listeners.forEach(callback => {
            try {
                callback(payload);
            } catch (error) {
                logger.error(`Error in ${event} listener`, error);
            }
        });
    }
    //#endregion
}
