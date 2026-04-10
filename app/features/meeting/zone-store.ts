import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { CallExitContext } from "./call-room/models";
import { DeviceStore } from "./device-store";
import { HeartbeatStore } from "./heartbeat-store";
import {
    ActivePermissionModal,
    CallPhase,
    type CallRoomParams,
    type DeviceChangeCallback,
    type DeviceChangeEvent,
    PostCallReason
} from "./models";
import { PermissionStore } from "./permission-store";
import { SpeakerTestStore } from "./speaker-test-store";
import type { MeetingStore } from "./store";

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
 * MeetingZoneStore is the orchestrator for the meeting environment.
 * 
 * It manages the meeting lifecycle phases (pre-call, in-call, post-call) and
 * coordinates between specialized child stores that handle specific functionality.
 * 
 * Child stores:
 * - DeviceStore: camera/mic/speaker device lists and selection
 * - PermissionStore: camera/microphone permission state and requests
 * - SpeakerTestStore: speaker testing functionality
 * - HeartbeatStore: presence heartbeat to backend
 */
export class MeetingZoneStore {

    //#region Properties
    meetingStore: MeetingStore;

    // Child Stores
    deviceStore: DeviceStore;
    permissionStore: PermissionStore;
    speakerTestStore: SpeakerTestStore;
    heartbeatStore: HeartbeatStore;

    // Lifecycle State
    callPhase: CallPhase = CallPhase.PRE_CALL;
    initState: DataState<void> = DataState.init();

    // Call Room Params
    callRoomParams: CallRoomParams | null = null;
    /** Rich metadata describing how the most recent call exit happened. */
    callExitContext: CallExitContext | null = null;
    postCallReason: PostCallReason | null = null;
    postCallErrorCode: number | null = null;

    // Lifecycle
    private _isMounted: boolean = false;
    //#endregion


    //#region Constructor
    constructor({ meetingStore }: { meetingStore: MeetingStore }) {
        this.meetingStore = meetingStore;

        // Initialize child stores
        this.deviceStore = new DeviceStore();
        this.permissionStore = new PermissionStore({ deviceStore: this.deviceStore });
        this.speakerTestStore = new SpeakerTestStore({ deviceStore: this.deviceStore });
        this.heartbeatStore = new HeartbeatStore({ meetingStore });

        makeObservable(this, {
            callPhase: observable.ref,
            initState: observable.ref,
            callExitContext: observable.ref,
            postCallReason: observable,
            postCallErrorCode: observable,
        });
    }
    //#endregion


    //#region Mount/Unmount
    mount(): void {
        if (this._isMounted) {
            logger.warn("Meeting Zone Store already mounted");
            return;
        }

        logger.debug("Mounting Meeting Zone Store");
        this._isMounted = true;

        // Add Event Listeners
        navigator.mediaDevices.addEventListener('devicechange', this.deviceStore.syncDevices);

        // Reset post call state
        this.callExitContext = null;
        this.postCallReason = null;
        this.postCallErrorCode = null;

        if (this.initState.isInit) {
            this.initialize();
        }
    }

    unmount(): void {
        if (!this._isMounted) {
            logger.warn("Meeting Zone Store not mounted");
            return;
        }

        logger.debug("Unmounting Meeting Zone Store");
        this._isMounted = false;

        // Remove Event Listeners
        navigator.mediaDevices.removeEventListener('devicechange', this.deviceStore.syncDevices);
        this.speakerTestStore.stop();

        // Stop heartbeat
        this.heartbeatStore.unmount();
    }
    //#endregion


    //#region Common Getters
    get t() {
        return this.meetingStore.t;
    }
    //#endregion


    //#region Delegated Getters - Permission Store (for backward compatibility)
    get cameraPermissionState() {
        return this.permissionStore.cameraPermissionState;
    }

    get microphonePermissionState() {
        return this.permissionStore.microphonePermissionState;
    }

    get isCameraPermissionGranted(): boolean {
        return this.permissionStore.isCameraPermissionGranted;
    }

    get isMicrophonePermissionGranted(): boolean {
        return this.permissionStore.isMicrophonePermissionGranted;
    }

    get isCameraMicrophonePermissionGranted(): boolean {
        return this.permissionStore.isCameraMicrophonePermissionGranted;
    }

    get isCameraAndMicrophonePermissionDenied(): boolean {
        return this.permissionStore.isCameraAndMicrophonePermissionDenied;
    }

    get activePermissionModal(): ActivePermissionModal | null {
        return this.permissionStore.activePermissionModal;
    }

    setShowPermissionModel(type: 'camera_denied' | 'microphone_denied' | 'camera_microphone' | null) {
        return this.permissionStore.setShowPermissionModel(type);
    }

    syncPermissionStates() {
        return this.permissionStore.syncPermissionStates();
    }

    shouldContinueCameraToggle() {
        return this.permissionStore.shouldContinueCameraToggle();
    }

    shouldContinueMicrophoneToggle() {
        return this.permissionStore.shouldContinueMicrophoneToggle();
    }

    requestCameraPermission() {
        return this.permissionStore.requestCameraPermission();
    }

    requestMicrophonePermission() {
        return this.permissionStore.requestMicrophonePermission();
    }

    requestCameraAndMicPermission() {
        return this.permissionStore.requestCameraAndMicPermission();
    }

    redirectToBrowserSettingsHelp() {
        return this.permissionStore.redirectToBrowserSettingsHelp();
    }
    //#endregion


    //#region Delegated Getters - Device Store (for backward compatibility)
    get microphones() {
        return this.deviceStore.microphones;
    }

    get speakers() {
        return this.deviceStore.speakers;
    }

    get cameras() {
        return this.deviceStore.cameras;
    }

    get selectedMicrophone() {
        return this.deviceStore.selectedMicrophone;
    }

    get selectedSpeaker() {
        return this.deviceStore.selectedSpeaker;
    }

    get selectedCamera() {
        return this.deviceStore.selectedCamera;
    }

    get selectedCameraId() {
        return this.deviceStore.selectedCameraId;
    }

    get selectedMicrophoneId() {
        return this.deviceStore.selectedMicrophoneId;
    }

    get selectedSpeakerId() {
        return this.deviceStore.selectedSpeakerId;
    }

    syncDevices = () => {
        return this.deviceStore.syncDevices();
    };

    setSelectedMicrophone(deviceId: string) {
        return this.deviceStore.setSelectedMicrophone(deviceId);
    }

    setSelectedSpeaker(deviceId: string) {
        return this.deviceStore.setSelectedSpeaker(deviceId);
    }

    setSelectedCamera(deviceId: string) {
        return this.deviceStore.setSelectedCamera(deviceId);
    }
    //#endregion


    //#region Delegated Getters - Speaker Test Store (for backward compatibility)
    get isTestingSpeaker() {
        return this.speakerTestStore.isTestingSpeaker;
    }

    testSpeaker() {
        return this.speakerTestStore.testSpeaker();
    }
    //#endregion


    //#region Delegated - Event Listeners (for backward compatibility)
    on<E extends DeviceChangeEvent>(event: E, callback: DeviceChangeCallback): () => void {
        return this.deviceStore.on(event, callback);
    }

    off<E extends DeviceChangeEvent>(event: E, callback: DeviceChangeCallback): void {
        return this.deviceStore.off(event, callback);
    }
    //#endregion


    //#region Initialization
    async initialize(): Promise<void> {
        try {
            runInAction(() => {
                this.initState = DataState.loading();
            });
            await this.permissionStore.syncPermissionStates();
            runInAction(() => {
                this.initState = DataState.data(undefined);
            });
            this.permissionStore.maybeShowPermissionModal();
            this.deviceStore.syncDevices();
        } catch (error) {
            logger.error("Error initialization meeting zone", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Call Room Enter and Exit
    enterCallRoom(callRoomParams: CallRoomParams): void {
        runInAction(() => {
            this.callRoomParams = callRoomParams;
            this.callExitContext = null;
            this.postCallReason = null;
            this.postCallErrorCode = null;
            this.callPhase = CallPhase.CALL_ROOM;
        });
    }

    /**
     * Transitions the meeting lifecycle into post-call using the supplied exit context.
     */
    enterPostCall(exitContext: CallExitContext): void {
        runInAction(() => {
            this.callPhase = CallPhase.POST_CALL;
            this.callExitContext = exitContext;
            this.postCallReason = exitContext.postCallReason;
            this.postCallErrorCode = exitContext.postCallErrorCode ?? null;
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
}
