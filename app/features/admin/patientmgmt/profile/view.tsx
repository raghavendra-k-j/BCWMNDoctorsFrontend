import { useSessionStore } from "@/features/session/context";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { canViewPatient } from "@/features/shared/permissions";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { usePatientDetailsStore } from "../details/context";
import { ProfileViewMode } from "../details/types";
import { PatientProfileEditView } from "./edit-view";
import { PatientProfileReadView } from "./read-view";
import { PatientProfileContext, PatientProfileStore } from "./store";

export default function PatientProfilePage() {
    const patientDetailsStore = usePatientDetailsStore();
    const sessionStore = useSessionStore();
    const storeRef = useRef<PatientProfileStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientProfileStore();
    }
    const store = storeRef.current;

    if (!canViewPatient(sessionStore.adminUser.sessionRole)) {
        return (<AdminPageForbidden />);
    }

    return (
        <PatientProfileContext.Provider value={storeRef.current}>
            <Observer>
                {() => {
                    if (patientDetailsStore.profileViewMode === ProfileViewMode.VIEW) {
                        return <PatientProfileReadView />;
                    }
                    else {
                        return (<PatientProfileEditView />);
                    }
                }}
            </Observer>
        </PatientProfileContext.Provider>
    );
}
