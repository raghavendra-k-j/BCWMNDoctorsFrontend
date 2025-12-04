export async function getCameraPermissionState(): Promise<PermissionState> {
    const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
    return result.state;
}


export async function getMicrophonePermissionState(): Promise<PermissionState> {
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return result.state;
}


export async function requestCameraPermission(): Promise<PermissionState> {
    let stream: MediaStream | null = null;

    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        return await getCameraPermissionState();
    } catch (error) {
        return 'denied';
    } finally {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    }
}


export async function requestMicrophonePermission(): Promise<PermissionState> {
    let stream: MediaStream | null = null;

    try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        return await getMicrophonePermissionState();
    } catch (error) {
        return 'denied';
    } finally {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    }
}


export async function requestCameraMicrophonePermission(): Promise<{
    camera: PermissionState;
    microphone: PermissionState;
}> {
    let stream: MediaStream | null = null;

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        const [camera, microphone] = await Promise.all([
            getCameraPermissionState(),
            getMicrophonePermissionState()
        ]);

        return { camera, microphone };
    } catch (error) {
        const [camera, microphone] = await Promise.all([
            getCameraPermissionState(),
            getMicrophonePermissionState()
        ]);

        return { camera, microphone };
    } finally {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    }
}
