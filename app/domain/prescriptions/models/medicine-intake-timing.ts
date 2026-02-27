import { z } from "zod";

export const MedicineIntakeTimingSchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type MedicineIntakeTiming = z.infer<typeof MedicineIntakeTimingSchema>;

export const medIntakeTimingOptions: MedicineIntakeTiming[] = [
    { value: "Before Meal", label: "Before Meal" },
    { value: "After Meal", label: "After Meal" },
    { value: "With Meal", label: "With Meal" },
    { value: "Empty Stomach", label: "Empty Stomach" },
    { value: "Anytime", label: "Anytime" },
];

export const medIntakeTimingOptionsValueLabelMap = new Map<string, string>();
medIntakeTimingOptions.forEach(option => {
    medIntakeTimingOptionsValueLabelMap.set(option.value, option.label);
});