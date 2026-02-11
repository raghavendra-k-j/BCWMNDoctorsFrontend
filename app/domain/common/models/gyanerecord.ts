/**
 * - The store holds string values (e.g., FieldState<string | null>)
 * - The models provide centralized options and labels
 * - Usage in SelectFormField:
 *   options={ClassName.values.map(v => v.value)}
 *   optionValue={(value: string) => value}
 *   optionLabel={(value: string) => ClassName.getLabel(value)}
 */

export class GynacOption {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    /**
     * Get the label for a given value from the options map.
     */
    static getLabel(value: string): string {
        const option = (this as any)._optionsMap?.get(value);
        return option?.label || value;
    }

    /**
     * Get the option instance for a given value from the options map.
     */
    static fromValue(value: string): GynacOption | null {
        return (this as any)._optionsMap?.get(value) || null;
    }

    /**
     * Get an array of all string values for use in SelectFormField options.
     */
    static getValues(): string[] {
        return (this as any).values?.map((v: GynacOption) => v.value) || [];
    }
}

export class YesNo extends GynacOption {
    static YES = new YesNo({ value: "yes", label: "Yes" });
    static NO = new YesNo({ value: "no", label: "No" });

    static readonly values = [YesNo.YES, YesNo.NO];
    private static readonly _optionsMap = new Map<string, YesNo>(
        YesNo.values.map(o => [o.value, o])
    );
}

export class ConsultationMode extends GynacOption {
    static IN_PERSON = new ConsultationMode({ value: "In-person", label: "In-person" });
    static ONLINE = new ConsultationMode({ value: "Online", label: "Online" });

    static readonly values = [ConsultationMode.IN_PERSON, ConsultationMode.ONLINE];
    private static readonly _optionsMap = new Map<string, ConsultationMode>(
        ConsultationMode.values.map(o => [o.value, o])
    );
}

export class Contraception extends GynacOption {
    static NONE = new Contraception({ value: "none", label: "None" });
    static PILL = new Contraception({ value: "pill", label: "Oral Contraceptive Pill" });
    static IUD = new Contraception({ value: "iud", label: "IUD" });
    static IMPLANT = new Contraception({ value: "implant", label: "Implant" });
    static INJECTION = new Contraception({ value: "injection", label: "Injection" });
    static OTHER = new Contraception({ value: "other", label: "Other" });

    static readonly values = [
        Contraception.NONE,
        Contraception.PILL,
        Contraception.IUD,
        Contraception.IMPLANT,
        Contraception.INJECTION,
        Contraception.OTHER
    ];
    private static readonly _optionsMap = new Map<string, Contraception>(
        Contraception.values.map(o => [o.value, o])
    );
}

export class MenstrualStatus extends GynacOption {
    static PRE_MENARCHE = new MenstrualStatus({ value: "Pre-Menarche", label: "Pre-Menarche" });
    static REPRODUCTIVE = new MenstrualStatus({ value: "Reproductive", label: "Reproductive" });
    static POST_MENARCHE = new MenstrualStatus({ value: "post Menarche", label: "post Menarche" });

    static readonly values = [
        MenstrualStatus.PRE_MENARCHE,
        MenstrualStatus.REPRODUCTIVE,
        MenstrualStatus.POST_MENARCHE
    ];
    private static readonly _optionsMap = new Map<string, MenstrualStatus>(
        MenstrualStatus.values.map(o => [o.value, o])
    );
}

export class MenstrualPattern extends GynacOption {
    static REGULAR = new MenstrualPattern({ value: "regular", label: "Regular" });
    static IRREGULAR = new MenstrualPattern({ value: "irregular", label: "Irregular" });

    static readonly values = [MenstrualPattern.REGULAR, MenstrualPattern.IRREGULAR];
    private static readonly _optionsMap = new Map<string, MenstrualPattern>(
        MenstrualPattern.values.map(o => [o.value, o])
    );
}

export class MenstrualFlow extends GynacOption {
    static LIGHT = new MenstrualFlow({ value: "light", label: "Light" });
    static MODERATE = new MenstrualFlow({ value: "moderate", label: "Moderate" });
    static HEAVY = new MenstrualFlow({ value: "heavy", label: "Heavy" });

    static readonly values = [
        MenstrualFlow.LIGHT,
        MenstrualFlow.MODERATE,
        MenstrualFlow.HEAVY
    ];
    private static readonly _optionsMap = new Map<string, MenstrualFlow>(
        MenstrualFlow.values.map(o => [o.value, o])
    );
}

export class PainSeverity extends GynacOption {
    static NONE = new PainSeverity({ value: "none", label: "None" });
    static MILD = new PainSeverity({ value: "mild", label: "Mild" });
    static MODERATE = new PainSeverity({ value: "moderate", label: "Moderate" });
    static SEVERE = new PainSeverity({ value: "severe", label: "Severe" });

    static readonly values = [
        PainSeverity.NONE,
        PainSeverity.MILD,
        PainSeverity.MODERATE,
        PainSeverity.SEVERE
    ];
    private static readonly _optionsMap = new Map<string, PainSeverity>(
        PainSeverity.values.map(o => [o.value, o])
    );
}

export class MicturitionStatus extends GynacOption {
    static NORMAL = new MicturitionStatus({ value: "normal", label: "Normal" });
    static FREQUENCY = new MicturitionStatus({ value: "frequency", label: "Frequency" });
    static URGENCY = new MicturitionStatus({ value: "urgency", label: "Urgency" });
    static DYSURIA = new MicturitionStatus({ value: "dysuria", label: "Dysuria" });
    static INCONTINENCE = new MicturitionStatus({ value: "incontinence", label: "Incontinence" });

    static readonly values = [
        MicturitionStatus.NORMAL,
        MicturitionStatus.FREQUENCY,
        MicturitionStatus.URGENCY,
        MicturitionStatus.DYSURIA,
        MicturitionStatus.INCONTINENCE
    ];
    private static readonly _optionsMap = new Map<string, MicturitionStatus>(
        MicturitionStatus.values.map(o => [o.value, o])
    );
}

export class BowelsStatus extends GynacOption {
    static NORMAL = new BowelsStatus({ value: "normal", label: "Normal" });
    static CONSTIPATION = new BowelsStatus({ value: "constipation", label: "Constipation" });
    static DIARRHEA = new BowelsStatus({ value: "diarrhea", label: "Diarrhea" });
    static IRREGULAR = new BowelsStatus({ value: "irregular", label: "Irregular" });

    static readonly values = [
        BowelsStatus.NORMAL,
        BowelsStatus.CONSTIPATION,
        BowelsStatus.DIARRHEA,
        BowelsStatus.IRREGULAR
    ];
    private static readonly _optionsMap = new Map<string, BowelsStatus>(
        BowelsStatus.values.map(o => [o.value, o])
    );
}

export class RecentWeightChange extends GynacOption {
    static NO_CHANGE = new RecentWeightChange({ value: "No change", label: "No change" });
    static INCREASED = new RecentWeightChange({ value: "Increased", label: "Increased" });
    static DECREASED = new RecentWeightChange({ value: "Decreased", label: "Decreased" });

    static readonly values = [
        RecentWeightChange.NO_CHANGE,
        RecentWeightChange.INCREASED,
        RecentWeightChange.DECREASED
    ];
    private static readonly _optionsMap = new Map<string, RecentWeightChange>(
        RecentWeightChange.values.map(o => [o.value, o])
    );
}

export class CervicalScreeningType extends GynacOption {
    static PAP_SMEAR = new CervicalScreeningType({ value: "Pap smear", label: "Pap smear" });
    static HPV = new CervicalScreeningType({ value: "HPV", label: "HPV" });

    static readonly values = [
        CervicalScreeningType.PAP_SMEAR,
        CervicalScreeningType.HPV
    ];
    private static readonly _optionsMap = new Map<string, CervicalScreeningType>(
        CervicalScreeningType.values.map(o => [o.value, o])
    );
}

export class CervicalScreeningResult extends GynacOption {
    static NORMAL = new CervicalScreeningResult({ value: "Normal", label: "Normal" });
    static ABNORMAL = new CervicalScreeningResult({ value: "Abnormal", label: "Abnormal" });

    static readonly values = [
        CervicalScreeningResult.NORMAL,
        CervicalScreeningResult.ABNORMAL
    ];
    private static readonly _optionsMap = new Map<string, CervicalScreeningResult>(
        CervicalScreeningResult.values.map(o => [o.value, o])
    );
}

export class PainDuration extends GynacOption {
    static DAY_1 = new PainDuration({ value: "Day 1", label: "Day 1" });
    static DAY_2 = new PainDuration({ value: "Day 2", label: "Day 2" });
    static DAY_3 = new PainDuration({ value: "Day 3", label: "Day 3" });
    static DAY_4 = new PainDuration({ value: "Day 4", label: "Day 4" });
    static DAY_5 = new PainDuration({ value: "Day 5", label: "Day 5" });

    static readonly values = [
        PainDuration.DAY_1,
        PainDuration.DAY_2,
        PainDuration.DAY_3,
        PainDuration.DAY_4,
        PainDuration.DAY_5
    ];
    private static readonly _optionsMap = new Map<string, PainDuration>(
        PainDuration.values.map(o => [o.value, o])
    );
}

export class MedicineTiming extends GynacOption {
    static BEFORE_MEAL = new MedicineTiming({ value: "before_meal", label: "Before Meal" });
    static AFTER_MEAL = new MedicineTiming({ value: "after_meal", label: "After Meal" });
    static WITH_MEAL = new MedicineTiming({ value: "with_meal", label: "With Meal" });
    static EMPTY_STOMACH = new MedicineTiming({ value: "empty_stomach", label: "Empty Stomach" });
    static ANYTIME = new MedicineTiming({ value: "anytime", label: "Anytime" });

    static readonly values = [
        MedicineTiming.BEFORE_MEAL,
        MedicineTiming.AFTER_MEAL,
        MedicineTiming.WITH_MEAL,
        MedicineTiming.EMPTY_STOMACH,
        MedicineTiming.ANYTIME
    ];
    private static readonly _optionsMap = new Map<string, MedicineTiming>(
        MedicineTiming.values.map(o => [o.value, o])
    );

    /**
     * Get the value for a given label.
     */
    static getValueFromLabel(label: string): string {
        const option = Array.from(this._optionsMap.values()).find(o => o.label === label);
        return option ? option.value : label;
    }
}

export class FollowUpOption extends GynacOption {
    static NONE = new FollowUpOption({ value: "none", label: "No Follow up required" });
    static DAYS = new FollowUpOption({ value: "days", label: "Days" });
    static WEEKS = new FollowUpOption({ value: "weeks", label: "Weeks" });
    static SPECIFIC_DATE = new FollowUpOption({ value: "specificDate", label: "Specific Date" });

    static readonly values = [
        FollowUpOption.NONE,
        FollowUpOption.DAYS,
        FollowUpOption.WEEKS,
        FollowUpOption.SPECIFIC_DATE
    ];
    private static readonly _optionsMap = new Map<string, FollowUpOption>(
        FollowUpOption.values.map(o => [o.value, o])
    );
}

export class VisitCategory extends GynacOption {
    static NORMAL = new VisitCategory({ value: "Normal", label: "Normal" });
    static FOLLOW_UP = new VisitCategory({ value: "Follow-up", label: "Follow-up" });
    static TRIAGE = new VisitCategory({ value: "Triage", label: "Triage" });

    static readonly values = [
        VisitCategory.NORMAL,
        VisitCategory.FOLLOW_UP,
        VisitCategory.TRIAGE
    ];
    private static readonly _optionsMap = new Map<string, VisitCategory>([
        [VisitCategory.NORMAL.value, VisitCategory.NORMAL],
        [VisitCategory.FOLLOW_UP.value, VisitCategory.FOLLOW_UP],
        [VisitCategory.TRIAGE.value, VisitCategory.TRIAGE],
    ]);
}

export class FilterConsultationMode extends GynacOption {
    static ONLINE = new FilterConsultationMode({ value: "Online", label: "Online" });
    static IN_PERSON = new FilterConsultationMode({ value: "In-Person", label: "In-person" });

    static readonly values = [FilterConsultationMode.ONLINE, FilterConsultationMode.IN_PERSON];
    private static readonly _optionsMap = new Map<string, FilterConsultationMode>(
        FilterConsultationMode.values.map(o => [o.value, o])
    );
}

export class FilterSeenBy extends GynacOption {
    static DR_SARAH = new FilterSeenBy({ value: "dr_sarah_johnson", label: "Dr. Sarah Johnson" });
    static DR_MICHAEL = new FilterSeenBy({ value: "dr_michael_chen", label: "Dr. Michael Chen" });

    static readonly values = [FilterSeenBy.DR_SARAH, FilterSeenBy.DR_MICHAEL];
    private static readonly _optionsMap = new Map<string, FilterSeenBy>(
        FilterSeenBy.values.map(o => [o.value, o])
    );
}
