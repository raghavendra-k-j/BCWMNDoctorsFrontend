import type { ApiError } from "@/infra/api/api-error";
import {
    SESSION_TIMEOUT_ERROR_CODE,
    SESSION_LOGGED_IN_ELSEWHERE_ERROR_CODE,
    SESSION_ENDED_ERROR_CODE,
} from "@/domain/auth/constants/error-codes";

export type SessionExpiryReason = "timeout" | "logged-in-elsewhere" | "session-ended" | "generic";

type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

export interface SessionExpiryDialogData {
    reason: SessionExpiryReason;
    timeoutMinutes: number | null;
}

export interface SessionExpiryCopy {
    title: string;
    description: string;
}

/** Derives dialog data (reason + timeout) from a 401 ApiError. */
export function getSessionExpiryDialogData(error: ApiError | null): SessionExpiryDialogData {
    if (!error) return { reason: "generic", timeoutMinutes: null };

    // Prefer error.code, fall back to error.data.reason
    const reasonCode =
        typeof error.code === "string" ? error.code
        : typeof error.data?.reason === "string" ? error.data.reason
        : null;

    return {
        reason: toSessionExpiryReason(reasonCode),
        timeoutMinutes: getTimeoutMinutes(error.data),
    };
}

/** Returns localised title + description strings for the given expiry reason. */
export function getSessionExpiryCopy({
    reason,
    timeoutMinutes,
    t,
}: {
    reason: SessionExpiryReason;
    timeoutMinutes: number | null;
    t: TranslateFn;
}): SessionExpiryCopy {
    switch (reason) {
        case "timeout":
            return {
                title: t("errors.sessionExpired.timeout.title"),
                description: timeoutMinutes !== null
                    ? t("errors.sessionExpired.timeout.description", { timeout: formatSessionTimeout(timeoutMinutes) })
                    : t("errors.sessionExpired.timeout.descriptionWithoutTimeout"),
            };
        case "logged-in-elsewhere":
            return {
                title: t("errors.sessionExpired.loggedInElsewhere.title"),
                description: t("errors.sessionExpired.loggedInElsewhere.description"),
            };
        case "session-ended":
            return {
                title: t("errors.sessionExpired.sessionEnded.title"),
                description: t("errors.sessionExpired.sessionEnded.description"),
            };
        default:
            return {
                title: t("errors.sessionExpired.generic.title"),
                description: t("errors.sessionExpired.generic.description"),
            };
    }
}

/** Formats a timeout duration as a human-readable string, e.g. "1 hour 30 minutes". */
export function formatSessionTimeout(timeoutMinutes: number): string {
    if (timeoutMinutes < 60) return formatDurationPart(timeoutMinutes, "minute");

    const hours = Math.floor(timeoutMinutes / 60);
    const minutes = timeoutMinutes % 60;

    return minutes === 0
        ? formatDurationPart(hours, "hour")
        : `${formatDurationPart(hours, "hour")} ${formatDurationPart(minutes, "minute")}`;
}

function toSessionExpiryReason(reasonCode: string | null): SessionExpiryReason {
    switch (reasonCode) {
        case SESSION_TIMEOUT_ERROR_CODE:             return "timeout";
        case SESSION_LOGGED_IN_ELSEWHERE_ERROR_CODE: return "logged-in-elsewhere";
        case SESSION_ENDED_ERROR_CODE:               return "session-ended";
        default:                                     return "generic";
    }
}

function getTimeoutMinutes(data: unknown): number | null {
    const raw = typeof data === "object" && data !== null
        ? (data as { timeoutMinutes?: unknown }).timeoutMinutes
        : null;

    if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) return Math.round(raw);

    if (typeof raw === "string") {
        const parsed = Number.parseInt(raw, 10);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }

    return null;
}

function formatDurationPart(value: number, unit: string): string {
    return `${value} ${unit}${value === 1 ? "" : "s"}`;
}
