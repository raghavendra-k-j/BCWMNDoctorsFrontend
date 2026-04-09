import { z } from "zod";

/**
 * Converts various input types (single string, number, or array) into a string array.
 * Specifically handles the painDuration field which can be a legacy number of days.
 */
export const toPainDurationArray = (val: unknown): string[] | null | undefined => {
    if (Array.isArray(val)) return val.map(v => v.toString());
    if (val === null || val === undefined) return val;
    
    // Legacy support: convert number of days (e.g., 3) to ["Day 1", "Day 2", "Day 3"]
    if (typeof val === 'number') {
        const days = [];
        for (let i = 1; i <= val; i++) days.push(`Day ${i}`);
        return days;
    }

    // Single value or comma-separated string
    if (typeof val === 'string' && val.trim() !== "") {
        return val.split(',').map(s => s.trim()).filter(s => s !== "");
    }
    
    return [];
};

/**
 * General helper to ensure a value is returned as a string array.
 */
export const toStringArray = (val: unknown): string[] | null | undefined => {
    if (Array.isArray(val)) return val.map(v => v.toString());
    if (val === null || val === undefined) return val;
    
    // Single value or comma-separated string
    if (typeof val === 'string' && val.trim() !== "") {
        return val.split(',').map(s => s.trim()).filter(s => s !== "");
    }
    
    if (typeof val === 'number') {
        return [val.toString()];
    }

    return [];
};

/**
 * Converts value to boolean. Handles 'yes' as true.
 */
export const toBoolean = (val: unknown): boolean | null | undefined => {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'string') {
        const lower = val.toLowerCase();
        if (lower === 'yes') return true;
        if (lower === 'no') return false;
    }
    return null;
};
