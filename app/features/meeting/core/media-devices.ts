import { logger } from "@/core/utils/logger";
import { isMobileDevice, MobileCameraFacingMode } from "@/features/meeting/core/device-specs";
import type { MediaDeviceInfo as MeetingMediaDeviceInfo } from "./modals";

/**
 * Device IDs that are not supported by the Zoom Video SDK.
 * Windows browsers expose virtual "communications" devices that the SDK cannot handle.
 * Also includes empty strings, which indicate inaccessible or invalid devices.
 */
const UNSUPPORTED_DEVICE_IDS = ['communications', ''];

/**
 * Mobile camera device IDs (facingMode values).
 * These are special device IDs used on mobile/tablet browsers.
 */
const MOBILE_CAMERA_DEVICE_IDS = [MobileCameraFacingMode.USER, MobileCameraFacingMode.ENVIRONMENT];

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
 * Checks if a device ID is a mobile camera facing mode.
 */
export function isMobileCameraDeviceId(deviceId: string): boolean {
    return (MOBILE_CAMERA_DEVICE_IDS as readonly string[]).includes(deviceId);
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
 * Gets the mobile camera devices for mobile/tablet browsers.
 * Mobile browsers only support front (user) and back (environment) cameras.
 * 
 * @returns Array of mobile camera devices with facingMode as deviceId.
 */
function getMobileCameraDevices(): MeetingMediaDeviceInfo[] {
    return [
        {
            label: 'Front Camera',
            deviceId: MobileCameraFacingMode.USER,
        },
        {
            label: 'Back Camera',
            deviceId: MobileCameraFacingMode.ENVIRONMENT,
        },
    ];
}

/**
 * Enumerates all media devices and returns them grouped by type.
 * Filters out unsupported device IDs (e.g., 'communications' on Windows, or empty strings).
 * Also skips devices with empty labels to avoid unusable entries.
 * 
 * For mobile/tablet devices, camera selection uses facingMode ('user' for front camera,
 * 'environment' for back camera) instead of deviceId, as mobile browsers don't support
 * external USB cameras.
 */
export async function getMediaDevicesByType(): Promise<MediaDevicesByType> {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const microphones: MeetingMediaDeviceInfo[] = [];
    const speakers: MeetingMediaDeviceInfo[] = [];
    let cameras: MeetingMediaDeviceInfo[] = [];

    // Check if we're on a mobile device
    const isMobile = isMobileDevice();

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
                // For mobile devices, we'll handle cameras separately
                if (!isMobile) {
                    cameras.push(mappedDevice);
                }
                break;
        }
    }

    // For mobile devices, use facingMode-based camera selection
    if (isMobile) {
        // Check if there are any video input devices available
        const hasVideoDevices = devices.some(d => d.kind === 'videoinput');
        if (hasVideoDevices) {
            cameras = getMobileCameraDevices();
            logger.debug('[MediaDevices] Mobile device detected, using facingMode for cameras:', cameras);
        }
    }

    return { microphones, speakers, cameras };
}

/**
 * Validates if a device ID is valid for switching.
 * Returns 'default' if the provided ID is unsupported.
 * 
 * For mobile cameras, this also accepts facingMode values ('user', 'environment').
 */
export function sanitizeDeviceId(deviceId: string | null): string | null {
    if (deviceId === null) {
        return null;
    }

    // Allow mobile camera facing mode values
    if (isMobileCameraDeviceId(deviceId)) {
        return deviceId;
    }

    if (!isSupportedDeviceId(deviceId)) {
        return 'default';
    }

    return deviceId;
}

/**
 * Gets the default camera device ID based on the device type.
 * For mobile devices, returns the front camera (facingMode: 'user').
 * For desktop devices, returns 'default'.
 */
export function getDefaultCameraDeviceId(): string {
    if (isMobileDevice()) {
        return MobileCameraFacingMode.USER;
    }
    return 'default';
}
