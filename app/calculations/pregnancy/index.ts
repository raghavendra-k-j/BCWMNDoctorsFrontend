/**
 * Pregnancy Calculations
 * 
 * All calculation functions related to pregnancy.
 * This includes gestational age, EDD, BMI, weight gain, etc.
 */

// Gestational Age Calculations (from LMP)
export {
    calculateGestationalAge,
    formatGestationalAgeLong,
} from "./gestational-age-calculation";

// Gestational Age Calculations (from EDD)
export {
    calculateGestationalAgeFromEDD,
    formatGestationalAgeFromEDDLong,
} from "./gestational-age-from-edd-calculation";

// EDD (Estimated Due Date) Calculations
export {
    calculateEDDFromLMP,
    getDisplayEDD,
} from "./edd-calculation";

// Postnatal Age Calculations
export {
    calculatePostnatalAge,
} from "./postnatal-age-calculation";

// Future calculations can be added here:
// - BMI calculation
// - Weight gain tracking
// - Trimester calculation
// - etc.
