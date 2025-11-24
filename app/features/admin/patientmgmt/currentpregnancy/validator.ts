// import type { ValidatorFn } from "@/ui/forms/field-state";

// /**
//  * Validator for LMP date field
//  */
// export function buildLmpDateValidator(): ValidatorFn<Date | null> {
//     return (value: Date | null) => {
//         // LMP is optional, so null is valid
//         if (!value) {
//             return { isValid: true };
//         }

//         // Check if date is in the future
//         const today = new Date();
//         today.setHours(0, 0, 0, 0);
        
//         if (value > today) {
//             return {
//                 isValid: false,
//                 error: "LMP date cannot be in the future",
//             };
//         }

//         // Check if date is too far in the past (e.g., more than 2 years)
//         const twoYearsAgo = new Date();
//         twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
        
//         if (value < twoYearsAgo) {
//             return {
//                 isValid: false,
//                 error: "LMP date seems too far in the past",
//             };
//         }

//         return { isValid: true };
//     };
// }

// /**
//  * Validator for EDD date field
//  */
// export function buildEddDateValidator(): ValidatorFn<Date | null> {
//     return (value: Date | null) => {
//         // EDD is optional, so null is valid
//         if (!value) {
//             return { isValid: true };
//         }

//         // EDD should typically be in the future or recent past
//         const sixMonthsAgo = new Date();
//         sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        
//         if (value < sixMonthsAgo) {
//             return {
//                 isValid: false,
//                 error: "EDD date seems too far in the past",
//             };
//         }

//         return { isValid: true };
//     };
// }

// /**
//  * Validator for pregnancy end date
//  */
// export function buildPregnancyEndDateValidator(): ValidatorFn<Date | null> {
//     return (value: Date | null) => {
//         // End date is optional, so null is valid
//         if (!value) {
//             return { isValid: true };
//         }

//         // End date should not be in the future
//         const today = new Date();
//         today.setHours(23, 59, 59, 999);
        
//         if (value > today) {
//             return {
//                 isValid: false,
//                 error: "Pregnancy end date cannot be in the future",
//             };
//         }

//         return { isValid: true };
//     };
// }

// /**
//  * Validator for pregnancy outcome field
//  */
// export function buildPregnancyOutcomeValidator(options?: {
//     required?: () => boolean;
//     maxLength?: number;
// }): ValidatorFn<string> {
//     const { required = () => false, maxLength = 200 } = options || {};

//     return (value: string) => {
//         const trimmedValue = value.trim();

//         // Check if required
//         if (required() && !trimmedValue) {
//             return {
//                 isValid: false,
//                 error: "Pregnancy outcome is required",
//             };
//         }

//         // Check max length
//         if (trimmedValue && trimmedValue.length > maxLength) {
//             return {
//                 isValid: false,
//                 error: `Pregnancy outcome must not exceed ${maxLength} characters`,
//             };
//         }

//         return { isValid: true };
//     };
// }