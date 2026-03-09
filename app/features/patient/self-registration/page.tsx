import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { commonNamespace, patientManagementNamespace } from "@/i18n/namespaces";
import { useSessionStore } from "@/features/session/context";
import type { PatientSignupRes } from "@/domain/patientmgmt/models/patient-signup-models";
import { PatientUpsertStore } from "../../admin/patientmgmt/upsert/store";
import PatientUpsertView from "../../admin/patientmgmt/upsert/view";
import { AuthHeader } from "@/features/auth/components/auth-page-container";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { RecordButton } from "@/features/transcribe";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { Button } from "@/ui/components/button";
import { AdminSubAppBarActions } from "@/features/shared/components/admin-containers/admin-subappbar";
import { Observer } from "mobx-react-lite";

export default function PatientSelfRegistrationPage() {
    const { t } = useTranslation([patientManagementNamespace, commonNamespace]);
    const navigate = useNavigate();
    const sessionStore = useSessionStore();

    const storeRef = useRef<PatientUpsertStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientUpsertStore({
            onSave: (result) => {
                // For self-registration, the result contains tokenLoginUrl which is a self-contained URL
                if ('tokenLoginUrl' in result) {
                    const signupRes = result as PatientSignupRes;
                    // Redirect to the token URL (contains full account setup URL)
                    window.location.href = signupRes.tokenLoginUrl;
                } else {
                    // Fallback: Navigate to patient home page (dashboard)
                    navigate(patientHomePageRoute);
                }
            },
            sessionStore,
            t: t,
            formAction: "self-registration"
        });
    }
    const store = storeRef.current;

    return (
        <div className="flex flex-col h-screen h-[100dvh] overflow-hidden bg-gray-50">
            <AuthHeader />
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title="Patient Self Registration"
                        variant="active"
                    />
                </AdminTitleGroup>
                <AdminSubAppBarActions>
                    <RecordButton
                        prompt={() => store.getTranscriptionPrompt()}
                        onResult={(result) => store.handleTranscriptionResult(result)}
                    />
                    <Observer>
                        {() => store.hasUserInput ? (
                            <Button variant="outline" onClick={() => store.clearForm()} className="hidden sm:inline-flex">
                                Clear
                            </Button>
                        ) : null}
                    </Observer>
                    <Button onClick={() => store.savePatient()}>
                        Complete Registration
                    </Button>
                </AdminSubAppBarActions>
            </AdminPageHeaderBar>
            <AdminScrollableContainer className="p-6 pb-24">
                <PatientUpsertView store={store} />
            </AdminScrollableContainer>
        </div>
    );
}
