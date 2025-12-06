import { logger } from "@/core/utils/logger";
import type { MediaDeviceInfo as MeetingMediaDeviceInfo } from "./modals";

/**
 * Device IDs that are not supported by the Zoom Video SDK.
 * Windows browsers expose virtual "communications" devices that the SDK cannot handle.
 * Also includes empty strings, which indicate inaccessible or invalid devices.
 */
const UNSUPPORTED_DEVICE_IDS = ['communications', ''];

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
 * Assigns default labels if the original label is empty for better UX.
 */
function mapToMediaDeviceInfo(device: MediaDeviceInfo): MeetingMediaDeviceInfo {
    let label = device.label;
    if (!label) {
        // Provide default labels for empty ones
        switch (device.kind) {
            case 'audioinput':
                label = 'Default Microphone';
                break;
            case 'audiooutput':
                label = 'Default Speaker';
                break;
            case 'videoinput':
                label = 'Default Camera';
                break;
            default:
                label = 'Unknown Device';
        }
    }
    return {
        deviceId: device.deviceId,
        label,
    };
}

/**
 * Enumerates all media devices and returns them grouped by type.
 * Filters out unsupported device IDs (e.g., 'communications' on Windows, or empty strings).
 * Also skips devices with empty labels to avoid unusable entries.
 */
export async function getMediaDevicesByType(): Promise<MediaDevicesByType> {
    const devices = await navigator.mediaDevices.enumerateDevices();
    logger.debug("Enumerated media devices:", devices);
    const microphones: MeetingMediaDeviceInfo[] = [];
    const speakers: MeetingMediaDeviceInfo[] = [];
    const cameras: MeetingMediaDeviceInfo[] = [];
    for (const device of devices) {
        // Skip unsupported device IDs or devices with empty labels
        if (!isSupportedDeviceId(device.deviceId) || !device.label) {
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
