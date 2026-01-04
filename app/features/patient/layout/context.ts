/**
 * Patient Layout Context - Provides store access to child components
 */

import { createContext, useContext } from "react";
import type { PatientLayoutStore } from "./store";

export const PatientLayoutContext = createContext<PatientLayoutStore | null>(null);

export function usePatientLayoutStore() {
    const store = useContext(PatientLayoutContext);
    if (!store) {
        throw new Error("usePatientLayoutStore must be used within PatientLayoutContext");
    }
    return store;
}
