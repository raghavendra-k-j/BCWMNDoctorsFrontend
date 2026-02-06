// zone-store.ts
import { PresenceLocation } from "@/domain/appt/models/meeting-details";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CALL_SOUND_FILES } from "./constants";
import { getMediaDevicesByType } from "./core/media-devices";
import type { MediaDeviceInfo } from "./core/modals";
import {
    getCameraPermissionState,
    getMicrophonePermissionState,
    requestCameraMicrophonePermission,
    requestCameraPermission,
    requestMicrophonePermission
} from "./core/permission-utils";
import {
    ActivePermissionModal,
    CallPhase,
    type CallRoomParams,
    type DeviceChangeCallback,
    type DeviceChangeEvent,
    type DeviceChangePayload,
    PostCallReason
} from "./models";
import type { MeetingStore } from "./store";
import { HeartbeatStore } from "./heartbeat-store";

//#region Context and Hooks
export const MeetingZoneContext = createContext<MeetingZoneStore | null>(null);
export const useMeetingZone = () => {
    const store = useContext(MeetingZoneContext);
    if (!store) {
        throw new Error("useMeetingZone must be used within a MeetingZoneContext.Provider");
    }
    return store;
};
//#endregion


//#region Store
/**
 * MeetingZoneStore manages the overall meeting environment, device permissions, and the meeting lifecycle phases.
 * It handles the global state for devices (camera/mic/speakers) and transitions between pre-call, in-call, and post-call states.
 */
export class MeetingZoneStore {

    //#region Properties
    meetingStore: MeetingStore;
    heartbeatStore: HeartbeatStore;

    callPhase: CallPhase = CallPhase.PRE_CALL;

    // Permission States
    private _cameraPermissionState: PermissionState | null = null;
    private _microphonePermissionState: PermissionState | null = null;

    // Devices
    microphones: MediaDeviceInfo[] = [];
    speakers: MediaDeviceInfo[] = [];
    cameras: MediaDeviceInfo[] = [];

    // Selected Device IDs
    private _selectedMicrophoneId: string | null = null;
    private _selectedSpeakerId: string | null = null;
    private _selectedCameraId: string | null = null;

    // UI State
    activePermissionModal: ActivePermissionModal | null = null;
    initState: DataState<void> = DataState.init();

    // Call Room Entering Params
    callRoomParams: CallRoomParams | null = null;
    postCallReason: PostCallReason | null = null;
    postCallErrorCode: number | null = null;

    // Audio Test
    private _testAudioElement: HTMLAudioElement | null = null;
    isTestingSpeaker: boolean = false;

    // Device Change Listeners
    private _deviceChangeListeners: Map<DeviceChangeEvent, Set<DeviceChangeCallback>> = new Map();

    // Lifecycle
    private _isMounted: boolean = false;
    //#endregion


    //#region Constructor
    constructor({ meetingStore }: { meetingStore: MeetingStore }) {
        this.meetingStore = meetingStore;
        this.heartbeatStore = new HeartbeatStore({ meetingStore });
        makeObservable<
            MeetingZoneStore,
            "_cameraPermissionState" | "_microphonePermissionState" |
            "_selectedMicrophoneId" | "_selectedSpeakerId" | "_selectedCameraId"
        >(this, {
            callPhase: observable.ref,

            _cameraPermissionState: observable,
            _microphonePermissionState: observable,

            microphones: observable.shallow,
            speakers: observable.shallow,
            cameras: observable.shallow,

            _selectedMicrophoneId: observable,
            _selectedSpeakerId: observable,
            _selectedCameraId: observable,

            initState: observable.ref,
            activePermissionModal: observable.ref,

            isTestingSpeaker: observable,

            postCallReason: observable,
            postCallErrorCode: observable,
        });
    }
    //#endregion

    //#region Mount/Unmount
    mount() {
        if (this._isMounted) {
            logger.warn("Meeting Zone Store already mounted");
            return;
        }

        logger.debug("Mounting Meeting Zone Store");
        this._isMounted = true;

        // Add Event Listeners
        navigator.mediaDevices.addEventListener('devicechange', this.syncDevices);

        // Reset post call state
        this.postCallReason = null;
        this.postCallErrorCode = null;

        if (this.initState.isInit) {
            this.initialize();
        }
    }

    unmount() {
        if (!this._isMounted) {
            logger.warn("Meeting Zone Store not mounted");
            return;
        }

        logger.debug("Unmounting Meeting Zone Store");
        this._isMounted = false;

        // Remove Event Listeners
        navigator.mediaDevices.removeEventListener('devicechange', this.syncDevices);
        this._stopTestAudio();
        
        // Stop heartbeat
        this.heartbeatStore.reset();
    }
    //#endregion


    //#region Common Getters
    get t() {
        return this.meetingStore.t;
    }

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

    get selectedMicrophone(): MediaDeviceInfo | null {
        return this.microphones.find(mic => mic.deviceId === this._selectedMicrophoneId) || null;
    }

    get selectedSpeaker(): MediaDeviceInfo | null {
        return this.speakers.find(spk => spk.deviceId === this._selectedSpeakerId) || null;
    }

    get selectedCamera(): MediaDeviceInfo | null {
        return this.cameras.find(cam => cam.deviceId === this._selectedCameraId) || null;
    }

    get selectedCameraId(): string | null {
        return this._selectedCameraId;
    }

    get selectedMicrophoneId(): string | null {
        return this._selectedMicrophoneId;
    }

    get selectedSpeakerId(): string | null {
        return this._selectedSpeakerId;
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
        } catch (error) {
            logger.error("Error initialization meeting zone", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Permission Modal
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
        // Show the modal if both are in prompt state
        if (this.cameraPermissionState === 'prompt' && this.microphonePermissionState === 'prompt') {
            this.showPermissionModal('camera_microphone');
        }
    }
    //#endregion

    //#region Sync Devices
    // Arrow function - used as event callback, automatically bound to instance
    syncDevices = async () => {
        const { microphones, speakers, cameras } = await getMediaDevicesByType();
        runInAction(() => {
            this.microphones = microphones;
            this.speakers = speakers;
            this.cameras = cameras;

            this._selectedMicrophoneId = this._resolveValidDeviceId(microphones, this._selectedMicrophoneId);
            this._selectedSpeakerId = this._resolveValidDeviceId(speakers, this._selectedSpeakerId);
            this._selectedCameraId = this._resolveValidDeviceId(cameras, this._selectedCameraId);
        });
    };

    private _resolveValidDeviceId(devices: MediaDeviceInfo[], currentId: string | null): string | null {
        if (devices.length === 0) return null;
        if (currentId && devices.some(d => d.deviceId === currentId)) {
            return currentId;
        }
        return devices[0].deviceId;
    }
    //#endregion


    //#region Sync Permission States
    // Updates the permisson states and syncs the devices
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

    // Syncs the permission states
    async syncPermissionStates() {
        const [camera, microphone] = await Promise.all([
            getCameraPermissionState(),
            getMicrophonePermissionState()
        ]);
        this.updatePermissionStates(camera, microphone);
    }
    //#endregion



    //#region Permission Helpers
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

    redirectToBrowserSettingsHelp() {
        window.open("https://support.google.com/chrome/answer/2693767?hl=en", "_blank");
    }
    //#endregion Permission Helpers



    //#region Call Room Enter and Exit
    enterCallRoom(callRoomParams: CallRoomParams): void {
        runInAction(() => {
            this.callRoomParams = callRoomParams;
            this.callPhase = CallPhase.CALL_ROOM;
        });
        this.heartbeatStore.updateLocation(PresenceLocation.IN_CALL);
    }

    enterPostCall(reason: PostCallReason = PostCallReason.ENDED_BY_USER, errorCode?: number): void {
        runInAction(() => {
            this.callPhase = CallPhase.POST_CALL;
            this.postCallReason = reason;
            if (errorCode !== undefined) {
                this.postCallErrorCode = errorCode;
            }
        });
    }
    //#endregion


    //#region Play Sound
    playSound(url: string): void {
        const audio = new Audio(url);
        audio.play().catch((error) => {
            logger.error("Error playing audio", error);
        });
    }
    //#endregion


    //#region Speaker testing
    private _stopTestAudio() {
        if (this._testAudioElement) {
            this._testAudioElement.pause();
            this._testAudioElement.currentTime = 0;
            this._testAudioElement = null;
        }
        runInAction(() => {
            this.isTestingSpeaker = false;
        });
    }

    async testSpeaker(): Promise<void> {
        if (this.isTestingSpeaker) {
            this._stopTestAudio();
            return;
        }

        const audio = new Audio(CALL_SOUND_FILES.SOUND_TEST);
        if (this._selectedSpeakerId && (audio as any).setSinkId) {
            (audio as any).setSinkId(this._selectedSpeakerId).catch((err: any) => {
                logger.warn("Failed to set sinkId for test audio", err);
            });
        }

        this._testAudioElement = audio;

        audio.addEventListener('ended', () => {
            this._stopTestAudio();
        });

        try {
            await audio.play();
            runInAction(() => {
                this.isTestingSpeaker = true;
            });
        } catch (error) {
            logger.error("Error playing audio", error);
            this._stopTestAudio();
            throw error;
        }
    }
    //#endregion


    //#region Device Selection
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


    //#region Event Listener Management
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