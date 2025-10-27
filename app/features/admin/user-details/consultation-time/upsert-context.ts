import { createContext, useContext } from "react";
import type { UpsertConsultationTimeStore } from "./upsert-store";

export const UpsertConsultationTimeContext = createContext<UpsertConsultationTimeStore | null>(null);

export function useUpsertConsultationTimeStore(): UpsertConsultationTimeStore {
    const context = useContext(UpsertConsultationTimeContext);
    if (!context) {
        throw new Error("useUpsertConsultationTimeStore must be used within UpsertConsultationTimeContext.Provider");
    }
    return context;
}
