/**
 * Defines the distinct phases of the pre-call experience.
 * Used to navigate between viewing appointment details and setting up devices.
 */
export enum PreCallPhase {
    APPOINTMENT_DETAILS = 'appointment_details',
    DEVICE_SETUP = 'device_setup',
}

/**
 * Represents the result of a network speed test.
 * Used to validate if the user's connection meets the meeting requirements.
 */
export interface SpeedTestResult {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
}

/**
 * Represents a persisted speed test result.
 * Used to avoid running the speed test repeatedly within a short timeframe.
 */
export interface CachedSpeedTestResult {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
    testedAt: string;
}

/**
 * Enumerates the sequential steps in the automated device check workflow.
 * Used to track progress through permission checks, speaker tests, and network tests.
 */
export enum AutoCheckStep {
    IDLE = 'idle',
    CHECKING_PERMISSIONS = 'checking_permissions',
    TESTING_SPEAKER = 'testing_speaker',
    TESTING_INTERNET = 'testing_internet',
    COMPLETED = 'completed',
}

/**
 * Categorizes the specific reasons why a user might be blocked from joining a meeting.
 * Used to determine which specific error message or action to present.
 */
export enum JoinIssueType {
    CAMERA_REQUIRED = 'camera_required',
    MICROPHONE_REQUIRED = 'microphone_required',
    SPEED_TEST_REQUIRED = 'speed_test_required',
    DOWNLOAD_SPEED_LOW = 'download_speed_low',
    UPLOAD_SPEED_LOW = 'upload_speed_low',
}

/**
 * Describes a blocking issue preventing meeting join.
 * Contains the type and localization keys for the title and description to display in the UI.
 */
export interface JoinIssue {
    type: JoinIssueType;
    titleKey: string;
    descriptionKey: string;
}