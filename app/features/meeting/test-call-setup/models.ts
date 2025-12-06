export enum TestCallStep {
    PERMISSIONS = 'permissions',
    INTERNET_SPEED = 'internet_speed',
    SPEAKER = 'speaker'
}

export enum TestStatus {
    IDLE = 'idle',
    RUNNING = 'running',
    SUCCESS = 'success',
    FAILURE = 'failure',
    WARNING = 'warning' // For slow internet
}

export interface SpeedTestResult {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
}
