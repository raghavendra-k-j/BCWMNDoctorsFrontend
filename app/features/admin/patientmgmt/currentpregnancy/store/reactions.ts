import { reaction } from "mobx";
import { dismissToast, warningToast } from "@/ui/components/toast";
import {
    buildLmpDateValidator,
    buildEddDateValidator,
    buildScanEddDateValidator,
    buildPregnancyEndDateValidator,
    buildGestationalAgeValidator,
} from "@/domain/validation/currentpregrancy-validation";
import { statusToOutcome } from "./utils";
import type { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store/store";

/**
 * Extract the entire setupReactions body.
 */
export function setupReactions(store: CurrentPregnancyStore) {
    reaction(
        () => [store.lmpDate.value, store.status] as const,
        ([lmpValue, status]) => {
            store.eddDate.validator = buildEddDateValidator(false, lmpValue);
            store.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                !!store.pregnancyOutcome.value,
                lmpValue,
                store.eddDate.value,
                store.pregnancyOutcome.value || statusToOutcome(store.status)
            );

            if (lmpValue) {
                // LMP has a value
                // Validate LMP first - if valid, auto-calculate EDD
                store.lmpDate.validate();

                if (!store.isReadOnly) {
                    if (!store.lmpDate.error) {
                        const calculatedEdd = new Date(lmpValue);
                        calculatedEdd.setDate(calculatedEdd.getDate() + 280);
                        store.eddDate.set(calculatedEdd);
                    } else {
                        // LMP invalid (e.g. future date) - do not pre-fill/clear EDD
                        store.eddDate.set(null);
                    }
                }

                // Calculate Gestational Age
                store.recalculateGestationalAge();
                if (!store.isReadOnly) store.gaRecordedAtDate = new Date();
            } else {
                // LMP is cleared - clear all dependent fields and their errors
                store.eddDate.set(null);
                store.eddDate.clearError();

                store.scanEddDate.set(null);
                store.scanEddDate.clearError();
            }

            // Update validators for either-or requirement
            const isRequired = store.status === "Pregnant" && !store.lmpDate.value && !store.scanEddDate.value;
            store.lmpDate.validator = buildLmpDateValidator(
                isRequired, 
                store.regDate,
                store.pregnancyEndDate.value,
                store.pregnancyOutcome.value
            );
            store.scanEddDate.validator = buildScanEddDateValidator(isRequired, store.eddDate.value);

            if (!isRequired) {
                if (store.lmpDate.value) store.lmpDate.validate(); else store.lmpDate.clearError();
                if (store.scanEddDate.value) store.scanEddDate.validate(); else store.scanEddDate.clearError();
            }

            // Validate remaining fields if they have values
            if (store.eddDate.value) store.eddDate.validate();
            if (store.pregnancyEndDate.value) store.pregnancyEndDate.validate();

            // Trigger unified recalculation
            store.recalculateGestationalAge();
        }
    );

    reaction(
        () => store.eddDate.value,
        (eddValue) => {
            store.scanEddDate.validator = buildScanEddDateValidator(false, eddValue);
            store.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                !!store.pregnancyOutcome.value,
                store.lmpDate.value,
                eddValue,
                store.pregnancyOutcome.value || statusToOutcome(store.status)
            );

            // Recalculate Gestational Age when EDD changes
            store.recalculateGestationalAge();

            if (store.scanEddDate.value) store.scanEddDate.validate();
            if (store.pregnancyEndDate.value) store.pregnancyEndDate.validate();
        }
    );

    // Reaction for Scan EDD changes
    reaction(
        () => [store.scanEddDate.value, store.status] as const,
        ([scanEddValue, status]) => {
            if (!store.isReadOnly) store.gaRecordedAtDate = new Date();
            // Recalculate Gestational Age when Scan EDD changes
            store.recalculateGestationalAge();

            // Update validators for either-or requirement
            const isRequired = store.status === "Pregnant" && !store.lmpDate.value && !store.scanEddDate.value;
            store.lmpDate.validator = buildLmpDateValidator(isRequired, store.regDate);
            store.scanEddDate.validator = buildScanEddDateValidator(isRequired, store.eddDate.value);

            if (!isRequired) {
                if (store.lmpDate.value) store.lmpDate.validate(); else store.lmpDate.clearError();
                if (store.scanEddDate.value) store.scanEddDate.validate(); else store.scanEddDate.clearError();
            }

            // Trigger unified recalculation
            store.recalculateGestationalAge();
        }
    );

    // Reaction for Outcome changes
    reaction(
        () => store.pregnancyOutcome.value,
        (outcome, previousOutcome) => {
            const isOutcomeSelected = !!outcome;
            store.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                isOutcomeSelected,
                store.lmpDate.value,
                store.eddDate.value,
                outcome
            );

            store.gestationalAge.validator = buildGestationalAgeValidator(false, outcome);
            store.gestationalAge.validate();

            // Clear end date on any definitive outcome swap or if cleared to placeholder
            if (previousOutcome !== undefined && previousOutcome !== outcome) {
                 store.pregnancyEndDate.set(null);
            } else if (!isOutcomeSelected) {
                 store.pregnancyEndDate.set(null);
            }

            store.pregnancyEndDate.clearError();

            // Rebuild LMP validator since it depends on the outcome name
            const isLmpRequired = store.status === "Pregnant" && !store.lmpDate.value && !store.scanEddDate.value;
            store.lmpDate.validator = buildLmpDateValidator(
                isLmpRequired, 
                store.regDate,
                store.pregnancyEndDate.value,
                outcome
            );
            if (store.lmpDate.value) store.lmpDate.validate(); else store.lmpDate.clearError();

            // Trigger unified recalculation
            store.recalculateGestationalAge();
        }
    );

    // Reaction for Outcome Date changes - recalculate GA at that specific moment
    reaction(
        () => store.pregnancyEndDate.value,
        (endDate) => {
            if (!store.isReadOnly) {
                store.recalculateGestationalAge();
                // If outcome date is cleared, also clear any existing validation errors on GA
                if (!endDate) {
                    store.gestationalAge.clearError();
                }

                // Rebuild LMP validator since it depends on outcome date
                const isLmpRequired = store.status === "Pregnant" && !store.lmpDate.value && !store.scanEddDate.value;
                store.lmpDate.validator = buildLmpDateValidator(
                    isLmpRequired, 
                    store.regDate,
                    endDate,
                    store.pregnancyOutcome.value
                );
                if (store.lmpDate.value) store.lmpDate.validate(); else store.lmpDate.clearError();
            }
        }
    );

    // Reaction for Scan EDD Warning (Toast)
    reaction(
        () => store.scanEddWarning,
        (warning) => {
            if (warning && !store.isReadOnly) {
                warningToast(warning, {
                    id: "scan-edd-variance-warning"
                });
            } else if (!warning) {
                dismissToast("scan-edd-variance-warning");
            }
        }
    );

    // Reaction for Status Field changes - trigger setStatus logic
    reaction(
        () => store.statusField.value,
        (next) => {
            const normalized = (next && typeof next === 'object') ? (next as any).value : next;
            if (normalized !== store.status) {
                store.setStatus(normalized);
            } else {
                // Even if status string is same, re-validate requirements in case field values changed
                const isRequired = normalized === "Pregnant" && !store.lmpDate.value && !store.scanEddDate.value;
                store.lmpDate.validator = buildLmpDateValidator(isRequired, store.regDate);
                store.scanEddDate.validator = buildScanEddDateValidator(isRequired, store.eddDate.value);
            }
        }
    );
}
