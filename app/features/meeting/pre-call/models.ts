/**
 * Defines the distinct phases of the pre-call experience.
 * Used to navigate between viewing appointment details and setting up devices.
 */
export enum PreCallPhase {
    APPOINTMENT_DETAILS = 'appointment_details',
    DEVICE_SETUP = 'device_setup',
}

/**
 * Represents the current phase of the speed test.
 * Used to show users what's currently being measured.
 */
export enum SpeedTestPhase {
    IDLE = 'idle',
    LATENCY = 'latency',
    DOWNLOAD = 'download',
    UPLOAD = 'upload',
    COMPLETED = 'completed',
}

/**
 * Represents live progress during a speed test.
 * Updated in real-time as measurements progress.
 */
export interface SpeedTestProgress {
    /** Current test phase */
    phase: SpeedTestPhase;
    /** Human-readable label for current phase (e.g., "Testing download speed...") */
    phaseLabel: string;
    /** Current download speed in Mbps (0 if not yet measured) */
    downloadSpeedMbps: number;
    /** Current upload speed in Mbps (0 if not yet measured) */
    uploadSpeedMbps: number;
    /** Current latency in ms (0 if not yet measured) */
    latencyMs: number;
    /** Number of completed measurement steps */
    completedSteps: number;
    /** Total number of measurement steps */
    totalSteps: number;
    /** Progress percentage (0-100) */
    progressPercent: number;
}

/**
 * Speed test error types for UI handling.
 * Used to categorize errors and show appropriate user messages.
 */
export enum SpeedTestErrorType {
    NETWORK_OFFLINE = 'network_offline',
    CONNECTION_LOST = 'connection_lost',
    ALL_TESTS_FAILED = 'all_tests_failed',
    TIMEOUT = 'timeout',
    UNKNOWN = 'unknown',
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