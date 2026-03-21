import type { ObsSummaryStore } from "./store";
import type { ObstetricSummaryResponse } from "../api/model/model";

export function createSummaryPayload(store: ObsSummaryStore) {
    const getValue = (value: string) => {
        const trimmed = value?.trim();
        return (trimmed && trimmed !== '') ? Number(trimmed) : null;
    };

    return {
        gravida: getValue(store.gravida.value),
        para: getValue(store.para.value),
        totalTermBirths: getValue(store.totalTermBirths.value),
        totalPretermBirths: getValue(store.totalPretermBirths.value),
        totalAbortions: getValue(store.totalAbortions.value),
        totalLivingChildren: getValue(store.totalLivingChildren.value),
        totalMiscarriages: getValue(store.totalMiscarriages.value),
        ectopic: getValue(store.totalEctopic.value),
    };
}

export function mapResponseToFormValues(summary: Partial<ObstetricSummaryResponse>) {
    return {
        gravida: summary.gravida != null ? String(summary.gravida) : "",
        para: summary.para != null ? String(summary.para) : "",
        totalTermBirths: summary.totalTermBirths != null ? String(summary.totalTermBirths) : "",
        totalPretermBirths: summary.totalPretermBirths != null ? String(summary.totalPretermBirths) : "",
        totalAbortions: summary.totalAbortions != null ? String(summary.totalAbortions) : "",
        totalLivingChildren: summary.totalLivingChildren != null ? String(summary.totalLivingChildren) : "",
        totalMiscarriages: summary.totalMiscarriages != null ? String(summary.totalMiscarriages) : "",
        totalEctopic: summary.ectopic != null ? String(summary.ectopic) : "",
    };
}
