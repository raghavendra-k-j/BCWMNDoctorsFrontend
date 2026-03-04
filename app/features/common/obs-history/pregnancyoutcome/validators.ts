import { errorToast } from "@/ui/components/toast";
import type { TFunction } from "i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import type { ObstetricHistoryRow, ModalFieldsState, FetusDetail, RiskFieldState } from "./types";

export const validateObstetricHistoryModal = (
    t: TFunction,
    modalFields: ModalFieldsState,
    fetusDetails: FetusDetail[],
    riskFields: Map<string, RiskFieldState>,
    selectedRisks: string[],
    existingHistory: ObstetricHistoryRow[],
    editingIndex: number | null
): boolean => {
    let isValid = true;
    let firstError: string | null = null;
    const setError = (error: string) => {
        if (!firstError) firstError = error;
        isValid = false;
    };

    if (modalFields.yearField) {
        modalFields.yearField.validate();
        if (modalFields.yearField.error) setError(modalFields.yearField.error);
    }
    if (modalFields.outcomeField) {
        modalFields.outcomeField.validate();
        if (modalFields.outcomeField.error) setError(modalFields.outcomeField.error);
    }
    if (modalFields.gestationalAgeField) {
        modalFields.gestationalAgeField.validate();
        if (modalFields.gestationalAgeField.error) setError(modalFields.gestationalAgeField.error);
    }
    if (modalFields.deliveryModeField) {
        modalFields.deliveryModeField.validate();
        if (modalFields.deliveryModeField.error) setError(modalFields.deliveryModeField.error);
    }
    if (modalFields.babyWeightField) {
        modalFields.babyWeightField.validate();
        if (modalFields.babyWeightField.error) setError(modalFields.babyWeightField.error);
    }
    if (modalFields.risksField) {
        modalFields.risksField.validate();
        if (modalFields.risksField.error) setError(modalFields.risksField.error);
    }
    if (modalFields.riskInputField) {
        modalFields.riskInputField.validate();
        if (modalFields.riskInputField.error) setError(modalFields.riskInputField.error);
    }
    if (modalFields.remarksField) {
        modalFields.remarksField.validate();
        if (modalFields.remarksField.error) setError(modalFields.remarksField.error);
    }
    if (modalFields.numberOfFetusField) {
        modalFields.numberOfFetusField.validate();
        if (modalFields.numberOfFetusField.error) setError(modalFields.numberOfFetusField.error);
    }
    if (modalFields.planofmangementField) {
        modalFields.planofmangementField.validate();
        if (modalFields.planofmangementField.error) setError(modalFields.planofmangementField.error);
    }

    // Chronological validation for pregnancy year
    if (isValid && modalFields.yearField && modalFields.yearField.value) {
        const currentYear = modalFields.yearField.value.getFullYear();
        const currentPregNo = Number(modalFields.pregnancyNo?.value);

        if (!isNaN(currentPregNo)) {
            for (let i = 0; i < existingHistory.length; i++) {
                // Skip the row we are currently editing
                if (editingIndex !== null && i === editingIndex) continue;

                const row = existingHistory[i];
                const rowYearStr = row.pregnancyYear.value;
                const rowPregNo = Number(row.pregnancyNo.value);

                if (rowYearStr && !isNaN(rowPregNo)) {
                    let rowYear: number | null = null;

                    if (/^\d{4}$/.test(rowYearStr)) {
                        rowYear = Number(rowYearStr);
                    } else {
                        const parsedDate = new Date(rowYearStr);
                        if (!isNaN(parsedDate.getTime())) {
                            rowYear = parsedDate.getFullYear();
                        }
                    }

                    if (rowYear !== null) {
                        if (rowPregNo < currentPregNo && rowYear > currentYear) {
                            const errorMsg = t("validation.year_before_previous", {
                                ns: obstetricHistoryNamespace,
                                prevNo: rowPregNo,
                                prevYear: rowYear
                            });
                            modalFields.yearField.error = errorMsg;
                            setError(errorMsg);
                            break;
                        }

                        if (rowPregNo > currentPregNo && rowYear < currentYear) {
                            const errorMsg = t("validation.year_after_subsequent", {
                                ns: obstetricHistoryNamespace,
                                nextNo: rowPregNo,
                                nextYear: rowYear
                            });
                            modalFields.yearField.error = errorMsg;
                            setError(errorMsg);
                            break;
                        }
                    }
                }
            }
        }
    }

    // Validate fetus details if numberOfFetus is specified
    if (modalFields.numberOfFetusField) {
        const numberOfFetuses = parseInt(modalFields.numberOfFetusField.value || "0");

        if (numberOfFetuses > 0) {
            let hasMissingFields = false;

            // Validate that we have the correct number of fetus details
            for (let i = 0; i < numberOfFetuses; i++) {
                const fetus = fetusDetails[i];

                if (!fetus) {
                    hasMissingFields = true;
                    isValid = false;
                    continue;
                }

                // Validate outcome
                if (!fetus.outcome.value || fetus.outcome.value === "") {
                    fetus.outcome.error = `Outcome is required`;
                    hasMissingFields = true;
                    isValid = false;
                }
                //commted might use later
                // Validate delivery mode
                // if (!fetus.deliveryMode.value || fetus.deliveryMode.value === "") {
                //     fetus.deliveryMode.error = `Delivery mode is required`;
                //     hasMissingFields = true;
                //     isValid = false;
                // }

                // Validate gender
                // if (!fetus.gender.value) {
                //     fetus.gender.error = `Gender is required`;
                //     hasMissingFields = true;
                //     isValid = false;
                // }

                // Validate weight
                // if (!fetus.weight.value || fetus.weight.value === "") {
                //     fetus.weight.error = `Birth weight is required`;
                //     hasMissingFields = true;
                //     isValid = false;
                // }
            }

            // Show simple toast message if validation failed
            if (hasMissingFields) {
                const msg = "Please complete all required fetus details fields";
                setError(msg);
            }
        }
    }

    // Validate per-risk "Plan of Management" entries
    if (selectedRisks && selectedRisks.length > 0) {
        for (const risk of selectedRisks) {
            const rf = riskFields.get(risk);
            if (rf) {
                rf.management.validate();
                if (rf.management.error) {
                    setError(`Plan of Management for "${risk}" is invalid: ${rf.management.error}`);
                }
            }
        }
    }

    if (firstError) {
       errorToast(firstError);
    }

    return isValid;
};
