export enum PreCallPhase {
    APPOINTMENT_DETAILS = 'appointment_details',
    DEVICE_SETUP = 'device_setup',
}

export interface SpeedTestResult {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
}

export interface CachedSpeedTestResult {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
    testedAt: string;
}

export enum AutoCheckStep {
    IDLE = 'idle',
    CHECKING_PERMISSIONS = 'checking_permissions',
    TESTING_SPEAKER = 'testing_speaker',
    TESTING_INTERNET = 'testing_internet',
    COMPLETED = 'completed',
}

export type JoinIssueType =
    | 'appt_completed'
    | 'appt_not_confirmed'
    | 'camera_required'
    | 'microphone_required'
    | 'speed_test_required'
    | 'download_speed_low'
    | 'upload_speed_low';

export interface JoinIssue {
    type: JoinIssueType;
    titleKey: string;
    descriptionKey: string;
}