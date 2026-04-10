/**
 * ga-utils.ts — Pure utility functions for gestational age string operations.
 *
 * Canonical GA format: "12W 4D" (weeks W, days D).
 * These functions parse and build that format without any UI or store dependency.
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export interface GAParts {
    /** Digits-only string for weeks, e.g. "12" or "" */
    weeks: string;
    /** Digits-only string for days, e.g. "4" or "" */
    days: string;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Parse a "12W 4D" formatted string into its individual parts.
 *
 * Handles all edge-cases:
 *   - "12W 4D"  → { weeks: "12", days: "4" }
 *   - "12W"     → { weeks: "12", days: "" }
 *   - "4D"      → { weeks: "", days: "4" }
 *   - ""        → { weeks: "", days: "" }
 */
export function parseGAString(gaValue: string): GAParts {
    const weeksMatch = gaValue.match(/(\d+)\s*W/i);
    const daysMatch = gaValue.match(/(\d+)\s*D/i);

    return {
        weeks: weeksMatch ? weeksMatch[1] : "",
        days: daysMatch ? daysMatch[1] : "",
    };
}

/**
 * Build the canonical GA string from separate weeks and days values.
 *
 * buildGAString("12", "4") → "12W 4D"
 * buildGAString("12", "")  → "12W"
 * buildGAString("", "4")   → "4D"
 * buildGAString("", "")    → ""
 */
export function buildGAString(weeks: string, days: string): string {
    if (!weeks && !days) return "";

    const parts: string[] = [];
    if (weeks) parts.push(`${weeks}W`);
    if (days) parts.push(`${days}D`);

    return parts.join(" ");
}

/**
 * Resolve the correct GA label based on pregnancy status.
 *
 * @param status  – One of "Mother (PNC)" | "Post-Termination" | "Miscarriage"
 * @returns       – Human-readable label like "GA At Delivery"
 */
export function getGALabelForStatus(
    status: "Mother (PNC)" | "Post-Termination" | "Miscarriage" | string
): string {
    switch (status) {
        case "Mother (PNC)":
            return "GA At Delivery";
        case "Post-Termination":
            return "GA At Termination";
        case "Miscarriage":
            return "GA At Miscarriage";
        default:
            return "Gestational Age";
    }
}

/**
 * Resolve the correct end-date label based on pregnancy status.
 *
 * @param status  – One of "Mother (PNC)" | "Post-Termination" | "Miscarriage"
 * @returns       – { label, placeholder }
 */
export function getEndDateLabelsForStatus(
    status: "Mother (PNC)" | "Post-Termination" | "Miscarriage" | string
): { label: string; placeholder: string } {
    switch (status) {
        case "Mother (PNC)":
            return { label: "Delivery Date", placeholder: "Select delivery date..." };
        case "Post-Termination":
            return { label: "Termination Date", placeholder: "Select termination date..." };
        case "Miscarriage":
            return { label: "Miscarriage Date", placeholder: "Select miscarriage date..." };
        default:
            return { label: "End Date", placeholder: "Select end date..." };
    }
}
