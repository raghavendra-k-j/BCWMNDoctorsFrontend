export function isScreenSharingSupported(): boolean {
    return 'getDisplayMedia' in navigator.mediaDevices;
}