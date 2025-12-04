import { logger } from "@/core/utils/logger";

export type MediaPermissionState = PermissionState | 'unknown';
export type MediaType = 'camera' | 'microphone' | 'both';

async function queryPermission(name: 'camera' | 'microphone'): Promise<MediaPermissionState> {
    try {
        const result = await navigator.permissions.query({ name: name as PermissionName });
        return result.state;
    } catch (error) {
        logger.warn(`${name} permission query not supported`, error);
        return 'unknown';
    }
}

async function requestMediaAccess(
    constraints: MediaStreamConstraints, 
    label: string
): Promise<boolean> {
    let stream: MediaStream | null = null;
    try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        logger.info(`${label} permission granted`);
        return true;
    } catch (error) {
        logger.error(`Failed to request ${label.toLowerCase()} permission`, error);
        return false;
    } finally {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            logger.debug(`Stopped ${label.toLowerCase()} tracks`);
        }
    }
}

export async function getCameraPermissionState(): Promise<MediaPermissionState> {
    return queryPermission('camera');
}

export async function getMicrophonePermission(): Promise<MediaPermissionState> {
    return queryPermission('microphone');
}

export async function requestCameraPermission(): Promise<boolean> {
    return requestMediaAccess({ video: true }, 'Camera');
}

export async function requestMicrophonePermission(): Promise<boolean> {
    return requestMediaAccess({ audio: true }, 'Microphone');
}