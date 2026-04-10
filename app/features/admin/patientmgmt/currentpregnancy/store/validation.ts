import { validationErrorToast } from "@/ui/components/toast";
import { buildPregnancyEndDateValidator } from "@/domain/validation/currentpregrancy-validation";
import { statusToOutcome } from "./utils";
import type { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store/store";

/**
 * Extract the entire validateForm body.
 */
export function validateForm(store: CurrentPregnancyStore): boolean {
    const isPregnant = store.status === "Pregnant";
    let errorMessages: string[] = [];

    // Clear end date error if NO outcome is selected
    if (isPregnant && !store.pregnancyOutcome.value) {
        store.pregnancyEndDate.clearError();
    }

    // First check the mandatory cross-field requirement
    if (store.lmpOrScanEddRequired) {
        // Trigger inline errors on the fields themselves
        store.lmpDate.validate();
        store.scanEddDate.validate();
        validationErrorToast(["Either Last Menstrual Period (LMP) or Scan EDD is required for an active pregnancy."]);
        return false;
    }

    // Validate individual fields, skipping irrelevant ones
    let hasError = false;

    // Always validate LMP and Scan EDD
    if (!store.lmpDate.validate()) {
        hasError = true;
        if (store.lmpDate.errorMessage) errorMessages.push(store.lmpDate.errorMessage);
    }
    if (!store.scanEddDate.validate()) {
        hasError = true;
        if (store.scanEddDate.errorMessage) errorMessages.push(store.scanEddDate.errorMessage);
    }

    // Always validate Gestational Age (e.g. checks against outcome threshold)
    if (!store.gestationalAge.validate()) {
        hasError = true;
        if (store.gestationalAge.errorMessage) errorMessages.push(store.gestationalAge.errorMessage);
    }

    // Validate end date and outcome for non-pregnant statuses OR when an outcome is selected
    if (!isPregnant || store.pregnancyOutcome.value) {
        // Re-sync validators with current state before validation
        store.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
            !!store.pregnancyOutcome.value,
            store.lmpDate.value,
            store.eddDate.value,
            store.pregnancyOutcome.value || statusToOutcome(store.status)
        );

        if (!store.pregnancyEndDate.validate()) {
            hasError = true;
            if (store.pregnancyEndDate.errorMessage) errorMessages.push(store.pregnancyEndDate.errorMessage);
        }
        if (!store.pregnancyOutcome.validate()) {
            hasError = true;
            if (store.pregnancyOutcome.errorMessage) errorMessages.push(store.pregnancyOutcome.errorMessage);
        }
    }

    if (hasError && errorMessages.length > 0) {
        validationErrorToast(errorMessages);
    }

    return !hasError;
}
