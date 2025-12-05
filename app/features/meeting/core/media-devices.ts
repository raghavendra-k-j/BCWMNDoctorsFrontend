import type { MediaDeviceInfo as MeetingMediaDeviceInfo } from "./modals";

/**
 * Device IDs that are not supported by the Zoom Video SDK.
 * Windows browsers expose virtual "communications" devices that the SDK cannot handle.
 */
const UNSUPPORTED_DEVICE_IDS = ['communications'];

/**
 * Result of enumerating media devices grouped by type.
 */
export type MediaDevicesByType = {
    microphones: MeetingMediaDeviceInfo[];
    speakers: MeetingMediaDeviceInfo[];
    cameras: MeetingMediaDeviceInfo[];
};

/**
 * Checks if a device ID is supported by the Zoom Video SDK.
 */
function isSupportedDeviceId(deviceId: string): boolean {
    return !UNSUPPORTED_DEVICE_IDS.includes(deviceId);
}

/**
 * Maps a browser MediaDeviceInfo to our internal MediaDeviceInfo type.
 */
function mapToMediaDeviceInfo(device: MediaDeviceInfo): MeetingMediaDeviceInfo {
    return {
        deviceId: device.deviceId,
        label: device.label,
    };
}

/**
 * Enumerates all media devices and returns them grouped by type.
 * Filters out unsupported device IDs (e.g., 'communications' on Windows).
 */
export async function getMediaDevicesByType(): Promise<MediaDevicesByType> {
    const devices = await navigator.mediaDevices.enumerateDevices();

    const microphones: MeetingMediaDeviceInfo[] = [];
    const speakers: MeetingMediaDeviceInfo[] = [];
    const cameras: MeetingMediaDeviceInfo[] = [];

    for (const device of devices) {
        // Skip unsupported device IDs (e.g., 'communications')
        if (!isSupportedDeviceId(device.deviceId)) {
            continue;
        }

        const mappedDevice = mapToMediaDeviceInfo(device);

        switch (device.kind) {
            case 'audioinput':
                microphones.push(mappedDevice);
                break;
            case 'audiooutput':
                speakers.push(mappedDevice);
                break;
            case 'videoinput':
                cameras.push(mappedDevice);
                break;
        }
    }

    return { microphones, speakers, cameras };
}

/**
 * Validates if a device ID is valid for switching.
 * Returns 'default' if the provided ID is unsupported.
 */
export function sanitizeDeviceId(deviceId: string | null): string | null {
    if (deviceId === null) {
        return null;
    }
    if (!isSupportedDeviceId(deviceId)) {
        return 'default';
    }
    return deviceId;
}
