export enum MedIntakeTiming {
    BEFORE_MEAL = "before_meal",
    AFTER_MEAL = "after_meal",
    WITH_MEAL = "with_meal",
    EMPTY_STOMACH = "empty_stomach",
    ANYTIME = "anytime",
}

export const MedIntakeTimingOptions = [
    { value: MedIntakeTiming.BEFORE_MEAL, label: "Before Meal" },
    { value: MedIntakeTiming.AFTER_MEAL, label: "After Meal" },
    { value: MedIntakeTiming.WITH_MEAL, label: "With Meal" },
    { value: MedIntakeTiming.EMPTY_STOMACH, label: "Empty Stomach" },
    { value: MedIntakeTiming.ANYTIME, label: "Anytime" },
];
