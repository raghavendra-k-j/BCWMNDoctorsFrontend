/**
 * Pre-Call Models
 * Contains enums and types used by the PreCallStore and views
 */

/**
 * Status for device/network tests
 */
export enum TestStatus {
    IDLE = 'idle',
    RUNNING = 'running',
    SUCCESS = 'success',
    FAILURE = 'failure',
    WARNING = 'warning' // For slow internet
}

/**
 * Pre-call phases - controls which view is displayed
 */
export enum PreCallPhase {
    /** Shows appointment details with Join button */
    APPOINTMENT_DETAILS = 'appointment_details',
    /** Shows camera preview, device tests, and join controls */
    DEVICE_SETUP = 'device_setup',
}

/**
 * Speed test result data
 */
export interface SpeedTestResult {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
}
