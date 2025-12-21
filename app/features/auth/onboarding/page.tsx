import { useEffect, useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Rocket } from "lucide-react";
import { useSessionStore } from "@/features/session/context";
import { AuthCardHeader, AuthHeroContent, SplitAuthContainer } from "../components/auth-container";
import { authNamespace } from "@/i18n/namespaces";
import { OnboardingStore } from "./store";
import { VerificationView } from "../verification/view";
import { DoctorProfileForm } from "../doctor-profile/view";
import { DoctorProfileContext } from "../doctor-profile/context";
import { Button } from "@/ui/components/button";
import { StaffProfileContext } from "../staff-profile/context";
import { StaffProfileForm } from "../staff-profile/view";

import { CurrentStaffUser } from "@/domain/common/models/current-staff-user";

export default function OnboardingPage() {
    const session = useSessionStore();
    const navigate = useNavigate();
    const { t } = useTranslation(authNamespace);

    const store = useMemo(() => new OnboardingStore({ sessionStore: session, navigate, t }), []);

    useEffect(() => {
        store.mount();
    }, [store]);

    const heroContent = (
        <AuthHeroContent
            title={t("onboarding.title")}
            subtitle={t("onboarding.subtitle")}
            icon={Rocket}
        />
    );

    return (
        <SplitAuthContainer hero={heroContent}>
            <Observer>
                {() => {
                    if (store.currentStep === 'verification') {
                        return (
                             <div className="space-y-6">
                                <VerificationView store={store.verificationStore} />
                                <div className="pt-4 flex justify-end">
                                    <Button 
                                        onClick={() => store.onVerificationContinue()}
                                        disabled={!store.isVerified}
                                    >
                                        {t("verification.continue")}
                                    </Button>
                                </div>
                             </div>
                        );
                    }

                    if (store.currentStep === 'profile') {
                        const isDoctor = session.currentUser?.isStaff && (session.currentUser as CurrentStaffUser).sessionRole?.type?.isDoctor;
                        
                        if (isDoctor) {
                             return (
                                <DoctorProfileContext.Provider value={store.doctorProfileStore}>
                                    <DoctorProfileForm />
                                </DoctorProfileContext.Provider>
                            );
                        } else if (session.currentUser?.isStaff) {
                             return (
                                <StaffProfileContext.Provider value={store.staffProfileStore}>
                                    <StaffProfileForm />
                                </StaffProfileContext.Provider>
                             );
                        } else {
                            // Patient or other - Maybe just "All set" or simple profile?
                            // User request focused on Doctor/Staff profile mostly.
                            // Falling back to a "Complete" message or simple placeholder.
                            return (
                                <div className="text-center p-8">
                                    <h3 className="text-lg font-medium">Profile Setup</h3>
                                    <p className="text-gray-500">You are all set! Click continue to go to dashboard.</p>
                                    <Button className="mt-4" onClick={() => navigate('/')}>Go to Dashboard</Button>
                                    {/* Ideally navigate to respective home */}
                                </div>
                            );
                        }
                    }

                    return null;
                }}
            </Observer>
        </SplitAuthContainer>
    );
}
