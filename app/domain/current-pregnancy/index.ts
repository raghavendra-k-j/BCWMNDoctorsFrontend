/**
 * Current Pregnancy Domain Module
 * 
 * This module exports all current pregnancy-related schemas, types, and utility functions.
 * Use this as the single import point for current pregnancy domain logic.
 */

// Schemas and Types
export {
    PregnancySummarySchema as CurrentPregnancySummarySchema,
    type PregnancySummary as CurrentPregnancySummary
} from "./current-pregnancy-schema";

// Calculations (imported from centralized calculations folder)
export {
    calculateGestationalAge,
    formatGestationalAgeLong,
    calculateGestationalAgeFromEDD,
    formatGestationalAgeFromEDDLong,
    calculateEDDFromLMP,
    getDisplayEDD,
} from "@/calculations/pregnancy";
