import { validationErrorToast } from "@/ui/components/toast";
import { buildPregnancyEndDateValidator, buildLmpDateValidator } from "@/domain/validation/currentpregrancy-validation";
import { statusToOutcome } from "./utils";
import type { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store/store";

/**
 * Extract the entire validateForm body.
 */
export function validateForm(store: CurrentPregnancyStore): boolean {
    const isPregnant = store.status === "Pregnant";
    let errorMessages: string[] = [];

    // Safely check if a real outcome is selected (ignore empty space or "Pregnant" placeholder)
    const outcomeStr = store.pregnancyOutcome.value?.trim();
    const hasValidOutcome = !!outcomeStr && outcomeStr !== "Pregnant";

    // Clear end date error and ensure validators are correct if NO valid outcome is selected for pregnant
    if (isPregnant && !hasValidOutcome) {
        // Rebuild validator with isRequired=false to clear any stale required validator
        store.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
            false,
            store.lmpDate.value,
            store.eddDate.value,
            null
        );
        store.pregnancyEndDate.clearError();
    }

    // First check the mandatory cross-field requirement
    if (store.lmpOrScanEddRequired) {
        // Trigger inline errors on the fields themselves
        store.lmpDate.validate();
        store.scanEddDate.validate();
        validationErrorToast([store.t("currentObs.errorLmpOrScanEddRequired") as string]);
        return false;
    }

    // Validate individual fields, skipping irrelevant ones
    let hasError = false;

    // Re-sync LMP Validator before testing
    store.lmpDate.validator = buildLmpDateValidator(
        store.status === "Pregnant" && !store.scanEddDate.value,
        store.regDate,
        store.pregnancyEndDate.value,
        store.pregnancyOutcome.value
    );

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

    // Validate end date and outcome for non-pregnant statuses OR when a valid outcome is selected
    if (!isPregnant || hasValidOutcome) {
        // Re-sync validators with current state before validation
        store.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
            !!hasValidOutcome,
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
