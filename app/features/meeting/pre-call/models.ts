export enum PreCallPhase {
    APPOINTMENT_DETAILS = 'appointment_details',
    DEVICE_SETUP = 'device_setup',
}

export interface SpeedTestResult {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
}