import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { adminPatientDetailRoute } from "@/features/shared/utils/patient-mgmnt-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Button } from "@/ui/components/button";
import { UserPlus, Users } from "lucide-react";
import { useNavigate } from "react-router";
import { useRef } from "react";
import { useSessionStore } from "@/features/session/context";
import { PatientUpsertStore } from "../upsert/store";
import PatientUpsertView from "../upsert/view";
import { navigateToPatientDetails } from "../utils/navigation";

export default function PatientNewPage() {
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const storeRef = useRef<PatientUpsertStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientUpsertStore({
            onSave: (patientDetails) => {
                navigateToPatientDetails(navigate, patientDetails.patientId);
            },
            sessionStore,
        });
    }
    const store = storeRef.current;
    return (
        <AdminFixedMain>
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title="Patients"
                        variant="inactive"
                        to="/admin/patients"
                        icon={Users}
                    />
                    <AdminPageCrumbSeparator />
                    <AdminPageCrumb
                        title="Add Patient"
                        variant="active"
                        icon={UserPlus}
                    />
                </AdminTitleGroup>
                <Button onClick={async () => { await store.savePatient(); }}>Save</Button>
            </AdminPageHeaderBar>
            <AdminScrollableContainer>
                <PatientUpsertView store={store} />
            </AdminScrollableContainer>
        </AdminFixedMain>
    );
}