import { formatLocalDateIso } from "@/core/utils/date-fmt";

/**
 * Map status labels to clinical outcome names for validators
 */
export function statusToOutcome(status: string | null): string | null {
    if (status === "Mother (PNC)") return "Delivery";
    if (status === "Post-Termination") return "Termination";
    if (status === "Miscarriage") return "Miscarriage";
    return null;
}

/**
 * Map clinical outcomes back to UI status labels (Frontend-only logic)
 */
export function outcomeToStatus(outcome: string | null): string | null {
    if (outcome === "Delivery") return "Mother (PNC)";
    if (outcome === "Termination") return "Post-Termination";
    if (outcome === "Miscarriage") return "Miscarriage";
    return outcome || "Pregnant";
}

/**
 * Format date for API
 */
export function formatDateForAPI(date: Date | null): string | null {
    if (!date) return null;
    return formatLocalDateIso(date);
}

/**
 * Parse date from API
 */
export function parseDate(dateStr: string | null | undefined): Date | null {
    if (!dateStr) return null;
    return new Date(dateStr);
}
