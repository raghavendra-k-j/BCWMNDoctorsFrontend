import { AccSetupGuard } from "@/features/session/acc-setup-guard";
import { useEffect, useMemo } from "react";
import { PatientRootContext } from "./context";
import { PatientRootStore } from "./store";

export function PatientRootProvider({ children }: { children: React.ReactNode }) {
    // Initialize Store
    const store = useMemo(() => new PatientRootStore(), []);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PatientRootContext.Provider value={store}>
            <AccSetupGuard>
                {children}
            </AccSetupGuard>
        </PatientRootContext.Provider>
    );
}
