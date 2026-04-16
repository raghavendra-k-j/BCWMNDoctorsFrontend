import { FieldState } from "@/ui/forms/field-state";
import { Gender } from "@/domain/common/models/gender";

export interface ObstetricHistoryRow {
    pregnancyNo: FieldState<string>;
    pregnancyYear: FieldState<string>;
    pregnancyOutcome: FieldState<string>;
    gestationalAge: FieldState<string>;
    modeOfDelivery: FieldState<string>;
    babyGender: FieldState<string>;
    babyWeight: FieldState<string>;
    risks: FieldState<string>;
    conceptionMethod: FieldState<string>;
    remarks: FieldState<string>;
    tearDetails: FieldState<string>;
    originalApiData?: any; // Store original API response for editing
}

export interface FetusDetail {
    outcome: FieldState<string | null>;
    deliveryMode: FieldState<string | null>;
    gender: FieldState<Gender | null>;
    weight: FieldState<string>;
}

export interface RiskFieldState {
    marked: FieldState<string | null>;
    complication: FieldState<string>;
    management: FieldState<string>;
}

export interface ModalFieldsState {
    pregnancyNo: FieldState<string> | null;
    yearField: FieldState<Date | null> | null;
    conceptionMethodField: FieldState<string | null> | null;
    numberOfFetusField: FieldState<string> | null;
    outcomeField: FieldState<string | null> | null;
    gestationalAgeField: FieldState<string> | null;
    deliveryModeField: FieldState<string | null> | null;
    babyGenderField: FieldState<Gender | null> | null;
    babyWeightField: FieldState<string> | null;
    risksField: FieldState<string> | null;
    riskInputField: FieldState<string> | null;
    remarksField: FieldState<string> | null;
    planofmangementField: FieldState<string> | null;
    tearDetailsField: FieldState<string | null> | null;
}
