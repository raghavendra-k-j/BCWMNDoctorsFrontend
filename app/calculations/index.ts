/**
 * Calculations Module
 * 
 * Central location for all calculation utilities across the application.
 * Organized by domain/feature.
 * 
 * Structure:
 * - pregnancy/     - Pregnancy-related calculations (GA, EDD, BMI, etc.)
 * - appointment/   - Appointment calculations (duration, fees, etc.) [Future]
 * - billing/       - Billing calculations (discounts, taxes, etc.) [Future]
 * - analytics/     - Analytics calculations (statistics, metrics, etc.) [Future]
 */

// Pregnancy Calculations
export {
    calculateGestationalAge,
    formatGestationalAgeLong,
    calculateGestationalAgeFromEDD,
    formatGestationalAgeFromEDDLong,
    calculateEDDFromLMP,
    getDisplayEDD,
} from "./pregnancy";

// Future calculation modules can be added here:
// export * from "./appointment";
// export * from "./billing";
// export * from "./analytics";
