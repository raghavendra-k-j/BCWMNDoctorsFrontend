import { useRef, useState } from "react";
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
import { PageCrumb } from "@/features/common/app-layout";
import { Button } from "@/ui/components/button";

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

    const [isRecording, setIsRecording] = useState(false);

    return (
        <div className="flex flex-col h-full h-[100dvh] overflow-hidden bg-gray-50">
            <AuthHeader />
            <AdminPageHeaderBar>
                <div className={isRecording ? "hidden sm:block" : ""}>
                    <AdminTitleGroup>
                        <PageCrumb
                            title="Patient Self Registration"
                            variant="active"
                        />
                    </AdminTitleGroup>
                </div>

                {/* Desktop Actions */}
                <div className="hidden sm:flex flex-row items-center gap-2">
                    <RecordButton
                        prompt={() => store.getTranscriptionPrompt()}
                        onResult={(result) => store.handleTranscriptionResult(result)}
                        onStateChange={(active) => setIsRecording(active)}
                    />
                    <Observer>
                        {() => store.hasUserInput ? (
                            <Button variant="outline" onClick={() => store.clearForm()}>
                                Clear
                            </Button>
                        ) : null}
                    </Observer>
                    <Button onClick={() => store.savePatient()}>
                        Complete Registration
                    </Button>
                </div>

                {/* Mobile Record Button */}
                <div className="sm:hidden flex flex-row items-center">
                    <RecordButton
                        prompt={() => store.getTranscriptionPrompt()}
                        onResult={(result) => store.handleTranscriptionResult(result)}
                        onStateChange={(active) => setIsRecording(active)}
                    />
                </div>
            </AdminPageHeaderBar>

            <AdminScrollableContainer>
                <div className="p-6 pb-28 sm:pb-6">
                    <PatientUpsertView store={store} />
                </div>
            </AdminScrollableContainer>

            {/* Mobile Fixed Footer */}
            <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-default p-4 flex gap-2 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <Observer>
                    {() => store.hasUserInput ? (
                        <Button variant="outline" onClick={() => store.clearForm()} className="flex-1">
                            Clear
                        </Button>
                    ) : null}
                </Observer>
                <Button onClick={() => store.savePatient()} className="flex-1">
                    Complete Registration
                </Button>
            </div>
        </div>
    );
}

