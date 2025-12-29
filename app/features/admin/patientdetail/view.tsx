import { useMemo } from "react";
import { PatientDetailsStore } from "./store";
import { PatientDetailsContext } from "./context";

export function PatientDetailsLayout() {
    const store = useMemo(() => new PatientDetailsStore(), []);
    return (<PatientDetailsContext.Provider value={store}>
        Patient Details Page
    </PatientDetailsContext.Provider>);
}