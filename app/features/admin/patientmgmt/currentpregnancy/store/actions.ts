import { runInAction } from "mobx";
import { logger } from "@/core/utils/logger";
import { toAppError } from "@/core/error/app-error-factory";
import { errorToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { getPregnancyByPatientId, createPregnancy, updatePregnancy, type PregnancyDetailsDto } from "../service";
import { outcomeToStatus, formatDateForAPI, parseDate } from "./utils";
import type { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store/store";

export async function loadPregnancyData(store: CurrentPregnancyStore, patientId: string) {
    store.patientId = patientId;
    logger.info(" Loading pregnancy for patient:", patientId);

    runInAction(() => {
        store.loadState = DataState.loading();
    });

    try {
        const data = (await getPregnancyByPatientId(patientId)).getOrThrow();
        logger.info(" Received data from API:", data);

        runInAction(() => {
            if (data) {
                store.pregnancyData = data;
                store.patientPregId = data.patientPregId ?? 0;
                // Parse and set field values
                store.lmpDate.value = parseDate(data.lmpDate);
                store.eddDate.value = parseDate(data.eddDate);
                store.scanEddDate.value = parseDate(data.scanEDD);
                store.pregnancyEndDate.value = parseDate(data.endDate);
                // Sanitize clinicalOutcome to avoid matching UI status strings like "Pregnant"
                const rawOutcome = data.outCome || null;
                const clinicalOutcome = rawOutcome === "Pregnant" || rawOutcome?.trim() === "" ? null : rawOutcome;
                store.pregnancyOutcome.set(clinicalOutcome);
                // Derive UI status from clinical outcome
                const derivedStatus = outcomeToStatus(clinicalOutcome);
                store.statusField.set(derivedStatus);
                store.status = derivedStatus;
                store.gestationalAge.set(data.gestationAge || "");
                store.modeOfConception.set(data.conceptionMode || null);
                store.gaRecordedAtDate = data.updatedAt ? new Date(data.updatedAt) : null;

                store.mode = "view";
                store.captureInitialValues(); // Capture after loading
                logger.info(" Loaded existing data, mode: view");
            } else {
                store.pregnancyData = null;
                store.patientPregId = 0;
                store.mode = "create";
                // Default to Pregnant for new records
                store.status = "Pregnant";
                store.statusField.set("Pregnant");
                store.captureInitialValues(); // Capture empty state
                logger.info(" No data found, mode: create, default status: Pregnant");
            }

            store.loadState = DataState.data(undefined);
        });
    } catch (error) {
        logger.error(" Load failed:", error);
        const appError = toAppError(error);
        runInAction(() => {
            store.loadState = DataState.error(appError);
        });
        errorToast(appError.message, {
            description: appError.description,
        });
    }
}

export async function createNewPregnancy(store: CurrentPregnancyStore): Promise<boolean> {
    if (!store.patientId) {
        errorToast("Patient ID is missing. Cannot save pregnancy data.");
        return false;
    }

    // Check if at least one field has data
    const hasAnyData =
        store.lmpDate.value ||
        store.eddDate.value ||
        store.scanEddDate.value ||
        store.pregnancyEndDate.value ||
        store.pregnancyOutcome.value ||
        store.modeOfConception.value;

    if (!hasAnyData) {
        errorToast("Please fill at least one field before saving.");
        return false;
    }

    if (!store.validateForm()) return false;

    logger.info("Creating new pregnancy");

    runInAction(() => {
        store.submitState = DataState.loading();
    });

    try {
        const payload: PregnancyDetailsDto = {
            patientId: store.patientId,
            lmpDate: formatDateForAPI(store.lmpDate.value),
            eddDate: formatDateForAPI(store.eddDate.value),
            scanEDD: formatDateForAPI(store.scanEddDate.value),
            endDate: formatDateForAPI(store.pregnancyEndDate.value),
            outCome: store.pregnancyOutcome.value || null,
            conceptionMode: store.modeOfConception.value || null,
            gestationAge: store.gestationalAge.value || null,
        };

        const savedData = (await createPregnancy(payload)).getOrThrow();

        runInAction(() => {
            store.pregnancyData = savedData;
            store.patientPregId = savedData.patientPregId ?? 0;
            store.lmpDate.value = parseDate(savedData.lmpDate);
            store.eddDate.value = parseDate(savedData.eddDate);
            store.scanEddDate.value = parseDate(savedData.scanEDD);
            store.pregnancyEndDate.value = parseDate(savedData.endDate);
            const rawOutcome = savedData.outCome || null;
            const clinicalOutcome = rawOutcome === "Pregnant" || rawOutcome?.trim() === "" ? null : rawOutcome;
            store.pregnancyOutcome.value = clinicalOutcome;

            // Reset UI status based on outcome (null -> Pregnant)
            const derivedStatus = outcomeToStatus(rawOutcome);
            store.statusField.set(derivedStatus);
            store.status = derivedStatus;
            store.modeOfConception.value = savedData.conceptionMode || null;
            store.gestationalAge.value = savedData.gestationAge || "";
            store.mode = "view";
            store.captureInitialValues();
            store.submitState = DataState.data(undefined);
        });

        successToast("Pregnancy data created successfully");
        logger.info("Created successfully, patientPregId:", store.patientPregId);

        return true;
    } catch (error) {
        logger.error("Create failed:", error);
        const appError = toAppError(error);
        runInAction(() => {
            store.submitState = DataState.error(appError);
        });
        errorToast(appError.message, {
            description: appError.description,
        });
        return false;
    }
}

export async function updateExistingPregnancy(store: CurrentPregnancyStore): Promise<boolean> {
    if (!store.patientId) {
        errorToast("Patient ID is missing. Cannot save.");
        return false;
    }

    if (!store.validateForm()) return false;

    logger.info("Updating pregnancy, ID:", store.patientPregId);

    runInAction(() => {
        store.submitState = DataState.loading();
    });

    try {
        const payload: PregnancyDetailsDto = {
            patientId: store.patientId,
            patientPregId: store.patientPregId,
            lmpDate: formatDateForAPI(store.lmpDate.value),
            eddDate: formatDateForAPI(store.eddDate.value),
            scanEDD: formatDateForAPI(store.scanEddDate.value),
            endDate: formatDateForAPI(store.pregnancyEndDate.value),
            outCome: store.pregnancyOutcome.value || null,
            conceptionMode: store.modeOfConception.value || null,
            gestationAge: store.gestationalAge.value || null,
        };

        const savedData = (await updatePregnancy(
            store.patientId,
            store.patientPregId,
            payload
        )).getOrThrow();

        runInAction(() => {
            store.pregnancyData = savedData;
            store.lmpDate.value = parseDate(savedData.lmpDate);
            store.eddDate.value = parseDate(savedData.eddDate);
            store.scanEddDate.value = parseDate(savedData.scanEDD);
            store.pregnancyEndDate.value = parseDate(savedData.endDate);
            const rawOutcome = savedData.outCome || null;
            const clinicalOutcome = rawOutcome === "Pregnant" || rawOutcome?.trim() === "" ? null : rawOutcome;
            store.pregnancyOutcome.value = clinicalOutcome;

            // Reset UI status based on outcome (null -> Pregnant)
            const derivedStatus = outcomeToStatus(rawOutcome);
            store.statusField.set(derivedStatus);
            store.status = derivedStatus;
            store.modeOfConception.value = savedData.conceptionMode || null;
            store.gestationalAge.value = savedData.gestationAge || "";
            store.mode = "view";
            store.captureInitialValues();
            store.submitState = DataState.data(undefined);
        });

        successToast("Pregnancy data updated successfully");
        logger.info("Updated successfully");

        return true;
    } catch (error) {
        logger.error("Update failed:", error);
        const appError = toAppError(error);
        runInAction(() => {
            store.submitState = DataState.error(appError);
        });
        errorToast(appError.message, {
            description: appError.description,
        });
        return false;
    }
}

/**
 * Unified submit method - automatically calls create or update based on mode
 */
export async function submit(store: CurrentPregnancyStore): Promise<boolean> {
    if (store.mode === "create") {
        return await createNewPregnancy(store);
    } else if (store.mode === "edit") {
        return await updateExistingPregnancy(store);
    }
    return false;
}
