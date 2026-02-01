import { useSessionStore } from "@/features/session/context";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { usePatientDetailsStore } from "../../admin/patientmgmt/details/context";
import { ProfileViewMode } from "../../admin/patientmgmt/details/types";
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

    if (!patientDetailsStore.canView) {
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
