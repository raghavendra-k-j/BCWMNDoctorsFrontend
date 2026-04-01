
import type { MeetingConfig } from "@/domain/appt/models/meeting-config";
import type { MeetingDetails } from "@/domain/appt/models/meeting-details";
import { JoinIssueType, NetworkAssessmentStatus, NetworkAssessmentReason, type JoinIssue, type NetworkAssessment } from './models';
import type { MeetingStartCountdown } from "../models";

/**
 * Calculates the remaining time until the meeting starts based on the current time.
 * Returns a breakdown of days, hours, minutes, and seconds remaining.
 */
export function calculateMeetingCountdown(startsAt: Date, endsAt: Date, now: Date = new Date()): MeetingStartCountdown {
    const isEnded = now >= endsAt;
    const isPast = now >= startsAt;
    let totalSeconds = 0;
    let days = 0, hours = 0, minutes = 0, seconds = 0;
    if (!isEnded && !isPast) {
        const diffMs = startsAt.getTime() - now.getTime();
        totalSeconds = Math.floor(diffMs / 1000);
        days = Math.floor(totalSeconds / 86400);
        hours = Math.floor((totalSeconds % 86400) / 3600);
        minutes = Math.floor((totalSeconds % 3600) / 60);
        seconds = totalSeconds % 60;
    }
    return {
        days,
        hours,
        minutes,
        seconds,
        totalSeconds,
        isPast,
        isEnded,
    };
}

/**
 * Validates the current state against meeting requirements to identify any issues preventing joining.
 * Checks for appointment status, device permissions, and network quality requirements.
 */
export function getPreCallJoinIssues(
    details: MeetingDetails,
    config: MeetingConfig,
    zonePermissionState: { isCameraPermissionGranted: boolean; isMicrophonePermissionGranted: boolean },
    assessment: NetworkAssessment,
): JoinIssue[] {
    const issues: JoinIssue[] = [];

    // --- Device permission checks (unchanged) ---
    if (config.requiredDevicePermissions.includes('camera') && !zonePermissionState.isCameraPermissionGranted) {
        issues.push({
            type: JoinIssueType.CAMERA_REQUIRED,
            titleKey: 'joinIssues.cameraRequired.title',
            descriptionKey: 'joinIssues.cameraRequired.description',
        });
    }

    if (config.requiredDevicePermissions.includes('microphone') && !zonePermissionState.isMicrophonePermissionGranted) {
        issues.push({
            type: JoinIssueType.MICROPHONE_REQUIRED,
            titleKey: 'joinIssues.microphoneRequired.title',
            descriptionKey: 'joinIssues.microphoneRequired.description',
        });
    }

    // --- Network assessment checks (block path only) ---
    if (assessment.status === NetworkAssessmentStatus.BLOCK) {
        if (assessment.reason === NetworkAssessmentReason.NO_TEST_RUN) {
            issues.push({
                type: JoinIssueType.SPEED_TEST_REQUIRED,
                titleKey: 'joinIssues.speedTestRequired.title',
                descriptionKey: 'joinIssues.speedTestRequired.description',
            });
        } else if (assessment.reason === NetworkAssessmentReason.DOWNLOAD_LOW ||
                   assessment.reason === NetworkAssessmentReason.BOTH_LOW) {
            issues.push({
                type: JoinIssueType.DOWNLOAD_SPEED_LOW,
                titleKey: 'joinIssues.downloadSpeedLow.title',
                descriptionKey: 'joinIssues.downloadSpeedLow.description',
            });
        }
        if (assessment.reason === NetworkAssessmentReason.UPLOAD_LOW ||
            assessment.reason === NetworkAssessmentReason.BOTH_LOW) {
            issues.push({
                type: JoinIssueType.UPLOAD_SPEED_LOW,
                titleKey: 'joinIssues.uploadSpeedLow.title',
                descriptionKey: 'joinIssues.uploadSpeedLow.description',
            });
        }
    }

    if (assessment.status === NetworkAssessmentStatus.TESTING) {
        issues.push({
            type: JoinIssueType.NETWORK_TESTING,
            titleKey: 'joinIssues.networkTesting.title',
            descriptionKey: 'joinIssues.networkTesting.description',
        });
    }

    if (assessment.status === NetworkAssessmentStatus.ERROR) {
        issues.push({
            type: JoinIssueType.NETWORK_ERROR,
            titleKey: 'joinIssues.networkError.title',
            descriptionKey: 'joinIssues.networkError.description',
        });
    }

    // IDLE with block policy — same as SPEED_TEST_REQUIRED
    if (assessment.status === NetworkAssessmentStatus.IDLE &&
        config.lowBandwidthAction === 'block') {
        issues.push({
            type: JoinIssueType.SPEED_TEST_REQUIRED,
            titleKey: 'joinIssues.speedTestRequired.title',
            descriptionKey: 'joinIssues.speedTestRequired.description',
        });
    }

    return issues;
}

export function formatLastTestedTime(isoDate: string): string {
    const testedAt = new Date(isoDate).getTime();
    const now = Date.now();
    const diffMs = now - testedAt;

    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "Just now";
}
