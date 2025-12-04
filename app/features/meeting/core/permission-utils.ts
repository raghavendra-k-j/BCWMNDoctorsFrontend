export async function getCameraPermissionState(): Promise<PermissionState> {
    const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
    return result.state;
}

export async function getMicrophonePermissionState(): Promise<PermissionState> {
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return result.state;
}


