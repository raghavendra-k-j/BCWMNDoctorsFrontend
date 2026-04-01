/**
 * Pure Network Assessment Policy Layer
 *
 * This module provides a pure function that computes network assessments
 * from raw speed test inputs. No side effects — all business logic for
 * determining pass/warn/block/error lives here.
 */

import type { LowBandwidthAction } from "@/domain/appt/models/meeting-config";
import type { SpeedTestResult } from "./models";
import { NetworkAssessmentReason, NetworkAssessmentStatus, SpeedTestErrorType, type NetworkAssessment } from "./models";

//#region Types

/**
 * Input for computing a network assessment.
 * All raw data needed to make a policy decision.
 */
export interface NetworkAssessmentInput {
    /** The configured policy action for low bandwidth situations */
    lowBandwidthAction: LowBandwidthAction;
    /** Minimum download threshold in Mbps */
    minDownloadBandwidthMbps: number;
    /** Minimum upload threshold in Mbps */
    minUploadBandwidthMbps: number;
    /** Whether a speed test is currently running */
    isTestRunning: boolean;
    /** The last completed speed test result (if any) */
    lastResult: SpeedTestResult | null;
    /** The error type from the last failed test (if any) */
    speedTestErrorType: SpeedTestErrorType | null;
    /** Timestamp of the last test (for generating stable keys) */
    lastTestedAt: string | null;
}

//#endregion

//#region Pure Policy Function

/**
 * Computes a network assessment from raw inputs.
 *
 * This is a pure function with no side effects. It maps the current state
 * of the speed test system into a normalized assessment that the entire
 * pre-call flow can consume.
 *
 * @param input - All raw data needed to compute the assessment
 * @returns A normalized NetworkAssessment
 */
export function computeNetworkAssessment(input: NetworkAssessmentInput): NetworkAssessment {
    // 1. If a test is actively running → status = TESTING
    if (input.isTestRunning) {
        return {
            status: NetworkAssessmentStatus.TESTING,
            reason: NetworkAssessmentReason.TEST_IN_PROGRESS,
            downloadSpeedMbps: null,
            uploadSpeedMbps: null,
            assessmentKey: 'testing',
        };
    }

    // 2. If the last test errored → status = ERROR
    if (input.speedTestErrorType != null) {
        return {
            status: NetworkAssessmentStatus.ERROR,
            reason: mapErrorTypeToReason(input.speedTestErrorType),
            downloadSpeedMbps: null,
            uploadSpeedMbps: null,
            assessmentKey: `error-${input.speedTestErrorType}`,
        };
    }

    // 3. If no result exists at all → IDLE
    if (input.lastResult == null) {
        return {
            status: NetworkAssessmentStatus.IDLE,
            reason: NetworkAssessmentReason.NO_TEST_RUN,
            downloadSpeedMbps: null,
            uploadSpeedMbps: null,
            assessmentKey: 'idle',
        };
    }

    // 4. Compare result against thresholds
    const { downloadSpeedMbps, uploadSpeedMbps } = input.lastResult;
    const downloadLow = downloadSpeedMbps < input.minDownloadBandwidthMbps;
    const uploadLow = uploadSpeedMbps < input.minUploadBandwidthMbps;

    if (!downloadLow && !uploadLow) {
        return {
            status: NetworkAssessmentStatus.PASS,
            reason: NetworkAssessmentReason.ALL_PASS,
            downloadSpeedMbps,
            uploadSpeedMbps,
            assessmentKey: `pass-${input.lastTestedAt}`,
        };
    }

    // Below threshold — apply policy
    const reason = downloadLow && uploadLow
        ? NetworkAssessmentReason.BOTH_LOW
        : downloadLow
            ? NetworkAssessmentReason.DOWNLOAD_LOW
            : NetworkAssessmentReason.UPLOAD_LOW;

    const status = input.lowBandwidthAction === 'warn'
        ? NetworkAssessmentStatus.WARN
        : NetworkAssessmentStatus.BLOCK;

    return {
        status,
        reason,
        downloadSpeedMbps,
        uploadSpeedMbps,
        assessmentKey: `${status}-${reason}-${input.lastTestedAt}`,
    };
}

//#endregion

//#region Helpers

/**
 * Maps speed test error types to network assessment reasons.
 */
function mapErrorTypeToReason(errorType: SpeedTestErrorType): NetworkAssessmentReason {
    switch (errorType) {
        case SpeedTestErrorType.NETWORK_OFFLINE:
            return NetworkAssessmentReason.NETWORK_OFFLINE;
        case SpeedTestErrorType.CONNECTION_LOST:
            return NetworkAssessmentReason.CONNECTION_LOST;
        case SpeedTestErrorType.ALL_TESTS_FAILED:
            return NetworkAssessmentReason.ALL_TESTS_FAILED;
        case SpeedTestErrorType.TIMEOUT:
            return NetworkAssessmentReason.TEST_TIMEOUT;
        default:
            return NetworkAssessmentReason.UNKNOWN_ERROR;
    }
}

//#endregion
