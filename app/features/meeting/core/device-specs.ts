/**
 * Device specification utilities for detecting device types and capabilities.
 * Useful for adapting behavior based on the user's device (mobile, tablet, desktop).
 */

/**
 * Mobile camera facing mode constants.
 * These are used instead of deviceId for mobile/tablet browsers.
 * 
 * @see https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints/facingMode
 */
export const MobileCameraFacingMode = {
    /** Front-facing camera (selfie camera) */
    USER: 'user',
    /** Back-facing camera (environment camera) */
    ENVIRONMENT: 'environment',
} as const;

export type MobileCameraFacingModeType = typeof MobileCameraFacingMode[keyof typeof MobileCameraFacingMode];

/**
 * Regular expression to detect mobile and tablet devices based on user agent.
 * Matches iPhone, iPad, iPod, and Android devices.
 */
const MOBILE_DEVICE_REGEX = /iPhone|iPad|iPod|Android/i;

/**
 * Regular expression to detect iOS devices specifically.
 */
const IOS_DEVICE_REGEX = /iPhone|iPad|iPod/i;

/**
 * Regular expression to detect Android devices specifically.
 */
const ANDROID_DEVICE_REGEX = /Android/i;

/**
 * Regular expression to detect tablet devices.
 * Tablets often have 'Tablet' in their user agent or are iPads.
 */
const TABLET_DEVICE_REGEX = /iPad|Tablet|PlayBook|Silk/i;

/**
 * Checks if the current device is a mobile or tablet device.
 * Mobile browsers and WebRTC only support built-in front and back cameras,
 * not external USB cameras.
 * 
 * @returns `true` if the device is mobile or tablet, `false` otherwise.
 */
export function isMobileDevice(): boolean {
    if (typeof navigator === 'undefined') {
        return false;
    }
    return MOBILE_DEVICE_REGEX.test(navigator.userAgent);
}

/**
 * Checks if the current device is an iOS device (iPhone, iPad, iPod).
 * 
 * @returns `true` if the device is iOS, `false` otherwise.
 */
export function isIOSDevice(): boolean {
    if (typeof navigator === 'undefined') {
        return false;
    }
    return IOS_DEVICE_REGEX.test(navigator.userAgent);
}

/**
 * Checks if the current device is an Android device.
 * 
 * @returns `true` if the device is Android, `false` otherwise.
 */
export function isAndroidDevice(): boolean {
    if (typeof navigator === 'undefined') {
        return false;
    }
    return ANDROID_DEVICE_REGEX.test(navigator.userAgent);
}

/**
 * Checks if the current device is a tablet device.
 * 
 * @returns `true` if the device is a tablet, `false` otherwise.
 */
export function isTabletDevice(): boolean {
    if (typeof navigator === 'undefined') {
        return false;
    }
    return TABLET_DEVICE_REGEX.test(navigator.userAgent);
}

/**
 * Checks if the device supports touch input.
 * 
 * @returns `true` if touch is supported, `false` otherwise.
 */
export function isTouchDevice(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/**
 * Checks if the current device is a desktop device.
 * A device is considered desktop if it's not mobile and not a tablet.
 * 
 * @returns `true` if the device is a desktop, `false` otherwise.
 */
export function isDesktopDevice(): boolean {
    return !isMobileDevice() && !isTabletDevice();
}

/**
 * Type representing the device category.
 */
export type DeviceCategory = 'mobile' | 'tablet' | 'desktop';

/**
 * Gets the device category based on user agent detection.
 * 
 * @returns The device category: 'mobile', 'tablet', or 'desktop'.
 */
export function getDeviceCategory(): DeviceCategory {
    if (isTabletDevice()) {
        return 'tablet';
    }
    if (isMobileDevice()) {
        return 'mobile';
    }
    return 'desktop';
}

/**
 * Checks if the device requires facingMode for camera selection.
 * Mobile and tablet browsers don't support external USB cameras and
 * must use facingMode ('user' or 'environment') instead of deviceId.
 * 
 * @returns `true` if facingMode should be used for camera selection.
 */
export function requiresFacingModeForCamera(): boolean {
    return isMobileDevice();
}