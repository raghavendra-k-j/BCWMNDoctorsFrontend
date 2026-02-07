import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import { getMediaDevicesByType } from "./core/media-devices";
import type { MediaDeviceInfo } from "./core/modals";
import type { DeviceChangeCallback, DeviceChangeEvent, DeviceChangePayload } from "./models";

/**
 * DeviceStore manages media device state (cameras, microphones, speakers).
 * 
 * Responsibilities:
 * - Holds lists of available devices
 * - Tracks selected device IDs
 * - Syncs devices when they change
 * - Emits device change events
 */
export class DeviceStore {

    // Device Lists
    microphones: MediaDeviceInfo[] = [];
    speakers: MediaDeviceInfo[] = [];
    cameras: MediaDeviceInfo[] = [];

    // Selected Device IDs (private backing fields)
    private _selectedMicrophoneId: string | null = null;
    private _selectedSpeakerId: string | null = null;
    private _selectedCameraId: string | null = null;

    // Device Change Listeners
    private _deviceChangeListeners: Map<DeviceChangeEvent, Set<DeviceChangeCallback>> = new Map();

    constructor() {
        makeObservable<
            DeviceStore,
            "_selectedMicrophoneId" | "_selectedSpeakerId" | "_selectedCameraId"
        >(this, {
            microphones: observable.shallow,
            speakers: observable.shallow,
            cameras: observable.shallow,

            _selectedMicrophoneId: observable,
            _selectedSpeakerId: observable,
            _selectedCameraId: observable,
        });
    }

    //#region Getters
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

    //#region Sync Devices
    /**
     * Syncs device lists from the browser.
     * Arrow function - used as event callback, automatically bound to instance.
     */
    syncDevices = async (): Promise<void> => {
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

    //#region Device Selection
    setSelectedMicrophone(deviceId: string): void {
        runInAction(() => {
            this._selectedMicrophoneId = deviceId;
        });
        this._emit('microphone-change', { deviceId });
    }

    setSelectedSpeaker(deviceId: string): void {
        runInAction(() => {
            this._selectedSpeakerId = deviceId;
        });
        this._emit('speaker-change', { deviceId });
    }

    setSelectedCamera(deviceId: string): void {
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
