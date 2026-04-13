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
/**
 * Normalize a variety of GA string formats into the canonical "12W 4D" format.
 * Useful for handling AI transcription or messy manual input.
 */
export function normalizeGAForInput(val: string): string {
    if (!val) return "";
    const trimmed = val.trim();

    // Already in canonical format or has units?
    if (trimmed.includes('W') || trimmed.includes('D')) return trimmed;

    // Handle "38.3" format (weeks.days)
    const dotMatch = trimmed.match(/^(\d+)\.(\d+)$/);
    if (dotMatch) return `${dotMatch[1]}W ${dotMatch[2]}D`;

    // Handle "38 weeks 3 days" or similar word-based formats
    const weekWordMatch = trimmed.match(/(\d+)\s*week/i);
    const dayWordMatch = trimmed.match(/(\d+)\s*day/i);
    if (weekWordMatch || dayWordMatch) {
        const w = weekWordMatch ? weekWordMatch[1] : "";
        const d = dayWordMatch ? dayWordMatch[1] : "";
        return buildGAString(w, d);
    }

    // Handle pure numeric "38" -> assume weeks "38W"
    if (/^\d+$/.test(trimmed)) return `${trimmed}W`;

    return trimmed;
}
