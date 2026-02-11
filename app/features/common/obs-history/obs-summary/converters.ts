import type { ObsSummaryStore } from "./store";
import type { ObstetricSummaryResponse } from "../api/model/model";

export function createSummaryPayload(store: ObsSummaryStore) {
    return {
        gravida: Number(store.gravida.value),
        para: Number(store.para.value),
        totalTermBirths: Number(store.totalTermBirths.value),
        totalPretermBirths: Number(store.totalPretermBirths.value),
        totalAbortions: Number(store.totalAbortions.value),
        totalLivingChildren: Number(store.totalLivingChildren.value),
        totalMiscarriages: Number(store.totalMiscarriages.value),
        ectopic: Number(store.totalEctopic.value),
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
