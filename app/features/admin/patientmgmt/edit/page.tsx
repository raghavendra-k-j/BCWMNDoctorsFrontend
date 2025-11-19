import { useRef } from "react";
import { useNavigate } from "react-router";
import PatientUpsertView from "../upsert/view";
import { usePatientIdFromPath } from "../details/utils";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { Button } from "@/ui/components/button";
import { PatientUpsertStore } from "../upsert/store";
import { useSessionStore } from "@/features/session/context";
import { navigateToPatientDetails } from "../utils/navigation";

export default function PatientEditPage() {
    const patientId = usePatientIdFromPath();
    const navigate = useNavigate();
    const sessionStore = useSessionStore();

    const storeRef = useRef<PatientUpsertStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientUpsertStore({
            patientId,
            onSave: () => navigateToPatientDetails(navigate, patientId),
            onCancel: () => navigate("../overview"),
            sessionStore,
        });
    }

    const store = storeRef.current;

    return (
        <>
            <AdminSubAppBar>
                <AdminSubAppBarTitle>Edit Patient</AdminSubAppBarTitle>
                <AdminSubAppBarActions>
                    <Button variant={"outline"} onClick={() => navigate("../overview")}>Cancel</Button>
                    <Button onClick={async () => { await store.savePatient(); }}>Save Changes</Button>
                </AdminSubAppBarActions>
            </AdminSubAppBar>
            <PatientUpsertView store={store} />
        </>
    );
}