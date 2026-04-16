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

    /**
     * Finds the best matching internal value based on a partial or case-insensitive label match.
     * Useful for medical transcription and voice input mapping.
     */
    static getValueFromPartialMatch(input: string): string | null {
        if (!input) return null;
        const normalizedInput = input.trim().toLowerCase();
        
        // Exact match (case insensitive)
        const options = (this as any).values as GynacOption[] | undefined;
        if (!options) return null;

        let bestMatch: string | null = null;
        
        // Priority 1: Exact label match
        const exactLabel = options.find(o => o.label.toLowerCase() === normalizedInput);
        if (exactLabel) return exactLabel.value;

        // Priority 2: Contains match
        const partialLabel = options.find(o => o.label.toLowerCase().includes(normalizedInput) || normalizedInput.includes(o.label.toLowerCase()));
        if (partialLabel) return partialLabel.value;

        // Priority 3: Value match
        const exactValue = options.find(o => o.value.toLowerCase() === normalizedInput);
        if (exactValue) return exactValue.value;

        return null;
    }
}

export class YesNo extends GynacOption {
    static YES = new YesNo({ value: "Yes", label: "Yes" });
    static NO = new YesNo({ value: "No", label: "No" });

    static readonly values = [YesNo.YES, YesNo.NO];
    private static readonly _optionsMap = new Map<string, YesNo>(
        YesNo.values.map(o => [o.value, o])
    );
}



export class Contraception extends GynacOption {
    static NONE = new Contraception({ value: "None", label: "None" });
    static PILL = new Contraception({ value: "Pill", label: "Oral Contraceptive Pill" });
    static IUD = new Contraception({ value: "IUD", label: "IUD" });
    static IMPLANT = new Contraception({ value: "Implant", label: "Implant" });
    static INJECTION = new Contraception({ value: "Injection", label: "Injection" });
    static OTHER = new Contraception({ value: "Other", label: "Other" });

    static readonly values = [
        Contraception.NONE,
        Contraception.PILL,
        Contraception.IUD,
        Contraception.IMPLANT,
        Contraception.INJECTION,
        Contraception.OTHER
    ];
}

export class MenstrualStatus extends GynacOption {
    static PRE_MENARCHE = new MenstrualStatus({ value: "Pre-Menarche", label: "Pre-Menarche" });
    static REPRODUCTIVE = new MenstrualStatus({ value: "Reproductive", label: "Reproductive" });
    static POST_MENARCHE = new MenstrualStatus({ value: "Post Menopausal", label: "Post Menopausal" });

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
    static REGULAR = new MenstrualPattern({ value: "Regular", label: "Regular" });
    static IRREGULAR = new MenstrualPattern({ value: "Irregular", label: "Irregular" });

    static readonly values = [MenstrualPattern.REGULAR, MenstrualPattern.IRREGULAR];
    private static readonly _optionsMap = new Map<string, MenstrualPattern>(
        MenstrualPattern.values.map(o => [o.value, o])
    );
}

export class MenstrualFlow extends GynacOption {
    static LIGHT = new MenstrualFlow({ value: "Light", label: "Light" });
    static MODERATE = new MenstrualFlow({ value: "Moderate", label: "Moderate" });
    static HEAVY = new MenstrualFlow({ value: "Heavy", label: "Heavy" });

    static readonly values = [
        MenstrualFlow.LIGHT,
        MenstrualFlow.MODERATE,
        MenstrualFlow.HEAVY
    ];

}

export class PainSeverity extends GynacOption {
    static NONE = new PainSeverity({ value: "None", label: "None" });
    static MILD = new PainSeverity({ value: "Mild", label: "Mild" });
    static MODERATE = new PainSeverity({ value: "Moderate", label: "Moderate" });
    static SEVERE = new PainSeverity({ value: "Severe", label: "Severe" });

    static readonly values = [
        PainSeverity.NONE,
        PainSeverity.MILD,
        PainSeverity.MODERATE,
        PainSeverity.SEVERE
    ];

}

export class MicturitionStatus extends GynacOption {
    static NORMAL = new MicturitionStatus({ value: "Normal", label: "Normal" });
    static FREQUENCY = new MicturitionStatus({ value: "Frequency", label: "Frequency" });
    static URGENCY = new MicturitionStatus({ value: "Urgency", label: "Urgency" });
    static DYSURIA = new MicturitionStatus({ value: "Dysuria", label: "Dysuria" });
    static INCONTINENCE = new MicturitionStatus({ value: "Incontinence", label: "Incontinence" });

    static readonly values = [
        MicturitionStatus.NORMAL,
        MicturitionStatus.FREQUENCY,
        MicturitionStatus.URGENCY,
        MicturitionStatus.DYSURIA,
        MicturitionStatus.INCONTINENCE
    ];

}

export class BowelsStatus extends GynacOption {
    static NORMAL = new BowelsStatus({ value: "Normal", label: "Normal" });
    static CONSTIPATION = new BowelsStatus({ value: "Constipation", label: "Constipation" });
    static DIARRHEA = new BowelsStatus({ value: "Diarrhea", label: "Diarrhea" });
    static IRREGULAR = new BowelsStatus({ value: "Irregular", label: "Irregular" });

    static readonly values = [
        BowelsStatus.NORMAL,
        BowelsStatus.CONSTIPATION,
        BowelsStatus.DIARRHEA,
        BowelsStatus.IRREGULAR
    ];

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

}

export class MedicineTiming extends GynacOption {
    static BEFORE_MEAL = new MedicineTiming({ value: "Before Meal", label: "Before Meal" });
    static AFTER_MEAL = new MedicineTiming({ value: "After Meal", label: "After Meal" });
    static WITH_MEAL = new MedicineTiming({ value: "With Meal", label: "With Meal" });
    static EMPTY_STOMACH = new MedicineTiming({ value: "Empty Stomach", label: "Empty Stomach" });
    static ANYTIME = new MedicineTiming({ value: "Anytime", label: "Anytime" });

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

export class DurationUnit extends GynacOption {
    static DAYS = new DurationUnit({ value: "Day/s", label: "Day/s" });
    static WEEKS = new DurationUnit({ value: "Week/s", label: "Week/s" });
    static MONTHS = new DurationUnit({ value: "Month/s", label: "Month/s" });
    // static YEARS = new DurationUnit({ value: "Year/s", label: "Year/s" });

    static readonly values = [
        DurationUnit.DAYS,
        DurationUnit.WEEKS,
        DurationUnit.MONTHS,
        // DurationUnit.YEARS
    ];
    private static readonly _optionsMap = new Map<string, DurationUnit>(
        DurationUnit.values.map(o => [o.value, o])
    );
}

export class VisitCategory extends GynacOption {
    static NORMAL = new VisitCategory({ value: "OPD Visit", label: "OPD Visit" });
    static FOLLOW_UP = new VisitCategory({ value: "Follow-up", label: "Follow-up" });
    static TRIAGE = new VisitCategory({ value: "Triage", label: "Triage" });

    static readonly values = [
        VisitCategory.NORMAL,
        VisitCategory.FOLLOW_UP,
        VisitCategory.TRIAGE
    ];

}
//filters options
export class FilterConsultationMode extends GynacOption {
    static ONLINE = new FilterConsultationMode({ value: "Online", label: "Online" });
    static IN_PERSON = new FilterConsultationMode({ value: "In-Person", label: "In-Person" });

    static readonly values = [FilterConsultationMode.ONLINE, FilterConsultationMode.IN_PERSON];
}
//consultation mode options for dropdown
export class ConsultationMode extends GynacOption {
    static ONLINE = new ConsultationMode({ value: "Online", label: "Online" });
    static IN_PERSON = new ConsultationMode({ value: "In-Person", label: "In-Person" });


    static readonly values = [ConsultationMode.IN_PERSON, ConsultationMode.ONLINE];
    private static readonly _optionsMap = new Map<string, ConsultationMode>(
        ConsultationMode.values.map(o => [o.value, o])
    );
}

export class RouteOfAdministration extends GynacOption {
    static ORAL = new RouteOfAdministration({ value: "Oral", label: "Oral" });
    static SUBLINGUAL = new RouteOfAdministration({ value: "Sublingual", label: "Sublingual" });
    static INTRAMUSCULAR = new RouteOfAdministration({ value: "Intramuscular", label: "Intramuscular" });
    static INTRAVENOUS = new RouteOfAdministration({ value: "Intravenous", label: "Intravenous" });
    static SUBCUTANEOUS = new RouteOfAdministration({ value: "Subcutaneous", label: "Subcutaneous" });
    static VAGINAL = new RouteOfAdministration({ value: "Vaginal", label: "Vaginal" });
    static INTRAVAGINAL = new RouteOfAdministration({ value: "Intravaginal (gel/cream)", label: "Intravaginal (gel/cream)" });
    static INTRACERVICAL = new RouteOfAdministration({ value: "Intracervical", label: "Intracervical" });
    static INTRAUTERINE = new RouteOfAdministration({ value: "Intrauterine", label: "Intrauterine" });
    static RECTAL = new RouteOfAdministration({ value: "Rectal", label: "Rectal" });
    static TOPICAL = new RouteOfAdministration({ value: "Topical", label: "Topical" });
    static INTRANASAL = new RouteOfAdministration({ value: "Intranasal", label: "Intranasal" });
    static INHALATION = new RouteOfAdministration({ value: "Inhalation", label: "Inhalation" });

    static readonly values = [
        RouteOfAdministration.ORAL,
        RouteOfAdministration.SUBLINGUAL,
        RouteOfAdministration.INTRAMUSCULAR,
        RouteOfAdministration.INTRAVENOUS,
        RouteOfAdministration.SUBCUTANEOUS,
        RouteOfAdministration.VAGINAL,
        RouteOfAdministration.INTRAVAGINAL,
        RouteOfAdministration.INTRACERVICAL,
        RouteOfAdministration.INTRAUTERINE,
        RouteOfAdministration.RECTAL,
        RouteOfAdministration.TOPICAL,
        RouteOfAdministration.INTRANASAL,
        RouteOfAdministration.INHALATION
    ];
    private static readonly _optionsMap = new Map<string, RouteOfAdministration>(
        RouteOfAdministration.values.map(o => [o.value, o])
    );
}

export class PrescriptionFrequency extends GynacOption {
    static F_1_1_1_1 = new PrescriptionFrequency({ value: "1-1-1-1", label: "1-1-1-1" });
    static F_1_1_0_1 = new PrescriptionFrequency({ value: "1-1-0-1", label: "1-1-0-1" });
    static F_1_0_1_1 = new PrescriptionFrequency({ value: "1-0-1-1", label: "1-0-1-1" });
    static F_1_0_0_1 = new PrescriptionFrequency({ value: "1-0-0-1", label: "1-0-0-1" });
    static F_1_0_1_0 = new PrescriptionFrequency({ value: "1-0-1-0", label: "1-0-1-0" });
    static F_1_1_0_0 = new PrescriptionFrequency({ value: "1-1-0-0", label: "1-1-0-0" });
    static F_0_1_1_0 = new PrescriptionFrequency({ value: "0-1-1-0", label: "0-1-1-0" });
    static F_0_0_1_1 = new PrescriptionFrequency({ value: "0-0-1-1", label: "0-0-1-1" });
    static F_1_0_0_0 = new PrescriptionFrequency({ value: "1-0-0-0", label: "1-0-0-0" });
    static F_0_0_0_1 = new PrescriptionFrequency({ value: "0-0-0-1", label: "0-0-0-1" });

    static readonly values = [
        PrescriptionFrequency.F_1_1_1_1,
        PrescriptionFrequency.F_1_1_0_1,
        PrescriptionFrequency.F_1_0_1_1,
        PrescriptionFrequency.F_1_0_0_1,
        PrescriptionFrequency.F_1_0_1_0,
        PrescriptionFrequency.F_1_1_0_0,
        PrescriptionFrequency.F_0_1_1_0,
        PrescriptionFrequency.F_0_0_1_1,
        PrescriptionFrequency.F_1_0_0_0,
        PrescriptionFrequency.F_0_0_0_1
    ];
}
