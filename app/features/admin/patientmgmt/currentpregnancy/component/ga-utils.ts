export interface GAParts {
    /** Digits-only string for weeks, e.g. "12" or "" */
    weeks: string;
    /** Digits-only string for days, e.g. "4" or "" */
    days: string;
}


export function parseGAString(gaValue: string): GAParts {
    const weeksMatch = gaValue.match(/(\d+)\s*W/i);
    const daysMatch = gaValue.match(/(\d+)\s*D/i);

    return {
        weeks: weeksMatch ? weeksMatch[1] : "",
        days: daysMatch ? daysMatch[1] : "",
    };
}

export function buildGAString(weeks: string, days: string): string {
    if (!weeks && !days) return "";

    const parts: string[] = [];
    if (weeks) parts.push(`${weeks} W`);
    if (days) parts.push(`${days} D`);

    return parts.join(" ");
}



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

export function normalizeGAForInput(val: string): string {
    if (!val) return "";
    const trimmed = val.trim();

    // Already has units? Parse and rebuild to ensure "Number Unit" spacing
    if (trimmed.includes('W') || trimmed.includes('D')) {
        const parts = parseGAString(trimmed);
        return buildGAString(parts.weeks, parts.days);
    }

    // Handle "38.3" format (weeks.days)
    const dotMatch = trimmed.match(/^(\d+)\.(\d+)$/);
    if (dotMatch) return `${dotMatch[1]} W ${dotMatch[2]} D`;

    // Handle "38 weeks 3 days" or similar word-based formats
    const weekWordMatch = trimmed.match(/(\d+)\s*week/i);
    const dayWordMatch = trimmed.match(/(\d+)\s*day/i);
    if (weekWordMatch || dayWordMatch) {
        const w = weekWordMatch ? weekWordMatch[1] : "";
        const d = dayWordMatch ? dayWordMatch[1] : "";
        return buildGAString(w, d);
    }

    // Handle pure numeric "38" -> assume weeks "38 W"
    if (/^\d+$/.test(trimmed)) return `${trimmed} W`;

    return trimmed;
}
