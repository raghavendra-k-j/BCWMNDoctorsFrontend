import { z } from "zod";

export const MedicineIntakeTimingSchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type MedicineIntakeTiming = z.infer<typeof MedicineIntakeTimingSchema>;

export const medIntakeTimingOptions: MedicineIntakeTiming[] = [
    { value: "before_meal", label: "Before Meal" },
    { value: "after_meal", label: "After Meal" },
    { value: "with_meal", label: "With Meal" },
    { value: "empty_stomach", label: "Empty Stomach" },
    { value: "anytime", label: "Anytime" },
];

export const medIntakeTimingOptionsValueLabelMap = new Map<string, string>();
medIntakeTimingOptions.forEach(option => {
    medIntakeTimingOptionsValueLabelMap.set(option.value, option.label);
});