import { FieldState } from "@/ui/forms/field-state";
import type {
    ModalFieldsState,
    FetusDetail,
    RiskFieldState,
    ObstetricHistoryRow
} from "./types";
import { Gender } from "@/domain/common/models/gender";
import { PREGNANCY_OUTCOME_OPTIONS, MODE_OF_DELIVERY_OPTIONS } from "../const/config";

export interface ParsedFormValues {
    pregnancyNo: string;
    pregnancyYear: Date | null;
    outcome: string;
    gestationalAge: string;
    deliveryMode: string;
    babyGender: Gender | null;
    babyWeight: string;
    risks: string;
    selectedRisks: string[];
    riskPlans: Map<string, string>;
    riskMarkedStatus: Map<string, boolean>; // Track isRisk status for each complication
    remarks: string;
    conceptionMethod: string;
    fetusDetails: { outcome: string; deliveryMode: string; gender: Gender | null; weight: string }[];
    numberOfFetuses: string;
    tearDetails: string;
}

export const buildHistoryPayload = (
    modalFields: ModalFieldsState,
    fetusDetails: FetusDetail[],
    selectedRisks: string[],
    riskFields: Map<string, RiskFieldState>
) => {
    // Construct structured risks array
    const structuredRisks = selectedRisks
        .map(risk => {
            const field = riskFields.get(risk)!;
            return {
                complication: risk,
                isRisk: field.marked.value === "Yes",
                planOfmanagement: field.management.value || ""
            };
        });

    const formatPregnancyYear = (date: Date | null): string | null => {
        if (!date) return null;
        return date.getFullYear().toString();
    }

    return {
        pregnancyNo: modalFields.pregnancyNo?.value ? Number(modalFields.pregnancyNo.value) : null,
        pregnancyYear: formatPregnancyYear(modalFields.yearField?.value ?? null),
        pregnancyOutcome: fetusDetails.map(f => f.outcome.value || "").join(", "),
        gestationalAge: modalFields.gestationalAgeField?.value ?? "",
        modeOfDelivery: fetusDetails.map(f => f.deliveryMode.value || "").join(", "),
        babyGender: fetusDetails.map(f => f.gender.value?.value || "").join(", "),
        babyWeight: fetusDetails.map(f => f.weight.value || "").join(", "),
        risks: structuredRisks,
        conceptionMethod: modalFields.conceptionMethodField?.value ?? "",
        remarks: modalFields.remarksField?.value || "",
        tearDetails: modalFields.tearDetailsField?.value ?? "",
    };
};

export const buildUpdatedApiData = (payload: any, fetusDetails: FetusDetail[]) => {
    return {
        ...payload,
        fetusDetails: fetusDetails.map(f => ({
            outCome: f.outcome.value,
            deliveryMode: f.deliveryMode.value,
            gender: f.gender.value?.value || f.gender.value,
            weight: f.weight.value
        }))
    };
};

export const mapApiItemToRow = (item: any): ObstetricHistoryRow => {
    // Handle risks - could be array or string
    let risksStr = "";

    if (Array.isArray(item.risks)) {
        risksStr = item.risks.map((r: any) => r.complication || r).join(", ");
    } else {
        risksStr = item.risks ?? "";
    }

    // Handle fetus details - could be array or comma-separated strings
    let outcomeStr = "";
    let deliveryModeStr = "";
    let genderStr = "";
    let weightStr = "";

    if (Array.isArray(item.fetusDetails)) {
        outcomeStr = item.fetusDetails.map((f: any) => f.outCome || "").join(", ");
        deliveryModeStr = item.fetusDetails.map((f: any) => f.deliveryMode || "").join(", ");
        genderStr = item.fetusDetails.map((f: any) => f.gender || "").join(", ");
        weightStr = item.fetusDetails.map((f: any) => f.weight || "").join(", ");
    } else {
        // Fallback to flat fields if backend returns old format
        outcomeStr = item.pregnancyOutcome ?? "";
        deliveryModeStr = item.modeOfDelivery ?? "";
        genderStr = item.babyGender ?? "";
        weightStr = item.babyWeight ?? "";
    }

    // Clean up remarks - extract only the user-entered remarks, not the auto-generated risk details
    let cleanRemarks = item.remarks ?? "";
    if (cleanRemarks) {
        // Remove auto-generated risk details from remarks
        const parts = cleanRemarks.split("; ");
        cleanRemarks = parts.filter((part: string) => {
            // Keep only parts that don't match the pattern "RiskName (Plan: ...)"
            return !part.includes("(Plan:") || !item.risks?.some((r: any) => part.startsWith(r.complication));
        }).join("; ");
    }

    return {
        pregnancyNo: new FieldState(item.pregnancyNo != null ? String(item.pregnancyNo) : ""),
        pregnancyYear: new FieldState(item.pregnancyYear ?? ""),
        pregnancyOutcome: new FieldState(outcomeStr),
        gestationalAge: new FieldState(item.gestationalAge ?? ""),
        modeOfDelivery: new FieldState(deliveryModeStr),
        babyGender: new FieldState(genderStr),
        babyWeight: new FieldState(weightStr),
        risks: new FieldState(risksStr),
        conceptionMethod: new FieldState(item.conceptionMode || item.conceptionMethod || ""),
        remarks: new FieldState(cleanRemarks),
        tearDetails: new FieldState(item.tearDetails ?? ""),
        originalApiData: item, // Store original API data for editing
    };
};

export const parseRowToFormValues = (row: ObstetricHistoryRow): ParsedFormValues => {
    const pregnancyNo = row.pregnancyNo.value ?? "";

    let pregnancyYear: Date | null = null;
    const yearVal = row.pregnancyYear.value;
    if (yearVal) {
        const maybeIso = new Date(yearVal);
        if (!isNaN(maybeIso.getTime())) {
            pregnancyYear = maybeIso;
        } else if (/^\d{4}$/.test(yearVal)) {
            pregnancyYear = new Date(Number(yearVal), 0, 1);
        }
    }

    const outcome = row.pregnancyOutcome.value ?? "";
    const gestationalAge = row.gestationalAge.value ?? "";
    const deliveryMode = row.modeOfDelivery.value ?? "";

    let babyGender: Gender | null = null;
    const genderValue = row.babyGender.value;
    if (genderValue) {
        const match = Gender.values.find((g: Gender) => {
            const matches =
                g.value === genderValue ||
                g.label === genderValue ||
                g.value?.toLowerCase() === genderValue?.toLowerCase() ||
                g.label?.toLowerCase() === genderValue?.toLowerCase();
            return matches;
        });
        babyGender = match ?? null;
    }

    const babyWeight = row.babyWeight.value ?? "";

    const risks = row.risks.value ?? "";
    const selectedRisks = risks.split(',').map(s => s.trim()).filter(s => s.length > 0);
    const riskPlans = new Map<string, string>();
    const riskMarkedStatus = new Map<string, boolean>();

    // If we have original API data, use it to populate risk details with plan of management and isRisk status
    if (row.originalApiData?.risks && Array.isArray(row.originalApiData.risks)) {
        row.originalApiData.risks.forEach((r: any) => {
            const riskName = r.complication;
            if (riskName) {
                // Store the isRisk status (defaults to true if not specified)
                riskMarkedStatus.set(riskName, r.isRisk !== undefined ? r.isRisk : true);

                if (r.planOfmanagement) {
                    riskPlans.set(riskName, r.planOfmanagement);
                } else if (row.originalApiData?.remarks) {
                    // Fallback: Try to extract plan from remarks for legacy data
                    const originalRemarks = row.originalApiData.remarks;
                    const escapedRiskName = riskName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const regex = new RegExp(`${escapedRiskName}\\s*\\(Plan:\\s*([^)]+)\\)`, 'i');
                    const match = originalRemarks.match(regex);
                    if (match && match[1]) {
                        riskPlans.set(riskName, match[1].trim());
                    }
                }
            }
        });
    }

    const remarks = row.remarks.value ?? "";
    const conceptionMethod = row.conceptionMethod.value ?? "";

    // Use original API data if available for fetus details
    let fetusCount = 0;
    let fetusDetailsInternal: { outCome: string, deliveryMode: string, gender: string, weight: string }[] = [];

    if (row.originalApiData?.fetusDetails && Array.isArray(row.originalApiData.fetusDetails)) {
        // Use structured data from API
        fetusDetailsInternal = row.originalApiData.fetusDetails;
        fetusCount = fetusDetailsInternal.length;
    } else {
        // Fallback: Parse from comma-separated strings
        const outcomes = (row.pregnancyOutcome.value || "").split(",").map(s => s.trim()).filter(s => s);
        const deliveryModes = (row.modeOfDelivery.value || "").split(",").map(s => s.trim()).filter(s => s);
        const weights = (row.babyWeight.value || "").split(",").map(s => s.trim()).filter(s => s);
        const genderStrs = (row.babyGender.value || "").split(",").map(s => s.trim()).filter(s => s);

        fetusCount = Math.max(outcomes.length, deliveryModes.length, weights.length, genderStrs.length);

        // Build fetus details from parsed data
        for (let i = 0; i < fetusCount; i++) {
            fetusDetailsInternal.push({
                outCome: outcomes[i] || "",
                deliveryMode: deliveryModes[i] || "",
                gender: genderStrs[i] || "",
                weight: weights[i] || ""
            });
        }
    }

    const fetusDetails = fetusDetailsInternal.map(fetusData => {
        // Handle Outcome (Case Insensitive Match)
        const outcomeVal = fetusData.outCome || "";
        let finalOutcome = "";
        if (outcomeVal) {
            const match = PREGNANCY_OUTCOME_OPTIONS.find(
                (opt: string) => opt.toLowerCase() === outcomeVal.toLowerCase()
            );
            finalOutcome = match || outcomeVal;
        }

        // Handle Delivery Mode (Case Insensitive Match)
        const deliveryVal = fetusData.deliveryMode || "";
        let finalDelivery = "";
        if (deliveryVal) {
            const match = MODE_OF_DELIVERY_OPTIONS.find(
                (opt: string) => opt.toLowerCase() === deliveryVal.toLowerCase()
            );
            finalDelivery = match || deliveryVal;
        }

        let finalGender: Gender | null = null;
        // Handle gender
        const gVal = fetusData.gender;
        if (gVal) {
            const match = Gender.values.find((g: Gender) =>
                g.value === gVal ||
                g.label === gVal ||
                g.value?.toLowerCase() === gVal?.toLowerCase() ||
                g.label?.toLowerCase() === gVal?.toLowerCase()
            );
            finalGender = match ?? null;
        }

        return {
            outcome: finalOutcome,
            deliveryMode: finalDelivery,
            gender: finalGender,
            weight: String(fetusData.weight || "")
        };
    });

    return {
        pregnancyNo,
        pregnancyYear,
        outcome,
        gestationalAge,
        deliveryMode,
        babyGender,
        babyWeight,
        risks,
        selectedRisks,
        riskPlans,
        riskMarkedStatus,
        remarks,
        conceptionMethod,
        fetusDetails,
        numberOfFetuses: fetusCount > 0 ? String(fetusCount) : "",
        tearDetails: row.tearDetails?.value ?? ""
    };
};
