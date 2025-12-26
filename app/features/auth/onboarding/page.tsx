import { useSessionStore } from "@/features/session/context";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Center } from "@/ui/components/center";
import { Empty } from "@/ui/components/empty";
import { Spinner } from "@/ui/components/spinner";
import { Button } from "@/ui/components/button/button";
import { CheckCircle, CircleAlert, Mail, Phone, UserCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { OnboardingLayout, StepCard } from "./components/onboarding-layout";
import { EmailVerificationView } from "./email-verification/view";
import { PhoneVerificationView } from "./phone-verification/view";
import { StaffProfileSetupView } from "./staff-profile/view";
import { OnboardingContext, OnboardingStore, type OnboardingStep, useOnboardingStore } from "./store";

//#region OnboardingPage
export default function OnboardingPage() {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    // Redirect to home if not logged in
    if (!sessionStore.isLoggedIn) {
        return <Navigate to={siteHomeRoute} replace />;
    }

    const currentUser = sessionStore.currentUser;
    const redirectPath = getRedirectPath(searchParams, currentUser.isStaff ? adminHomeRoute : patientHomePageRoute);

    const store = useMemo(() => new OnboardingStore({ sessionStore: sessionStore, navigate: navigate, t: t }), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    useEffect(() => {
        store.setRedirectPath(redirectPath);
    }, [store, redirectPath]);

    return (
        <OnboardingContext.Provider value={store}>
            <OnboardingLayout>
                <Observer>
                    {() => {
                        if (store.initDataState.isLoading) {
                            return <LoadingView />;
                        }
                        if (store.initDataState.isError) {
                            return (
                                <ErrorView
                                    message={store.initDataState.error?.message || "Something went wrong"}
                                    onRetry={() => store.loadInitData()}
                                />
                            );
                        }
                        if (store.initDataState.isSuccess) {
                            if (store.onboardingStatus.onboardingCompleted) {
                                return <Navigate to={redirectPath} replace />;
                            }
                            return <MainOnboardingContent redirectPath={redirectPath} />;
                        }
                        return null;
                    }}
                </Observer>
            </OnboardingLayout>
        </OnboardingContext.Provider>
    );
}
//#endregion

//#region LoadingView
function LoadingView() {
    return (
        <Center className="py-20">
            <Spinner className="size-8" />
        </Center>
    );
}
//#endregion

//#region ErrorView
function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
            <Empty
                icon={CircleAlert}
                title="Something went wrong"
                description={message}
            />
            <div className="mt-4 flex justify-center">
                <Button onClick={onRetry}>Try Again</Button>
            </div>
        </div>
    );
}
//#endregion

//#region MainOnboardingContent
const stepConfig: Record<OnboardingStep, { icon: React.ElementType; titleKey: string; descriptionKey: string }> = {
    "unknown": { icon: UserCircle, titleKey: "onboarding.title", descriptionKey: "onboarding.subtitle" },
    "email-verification": { icon: Mail, titleKey: "onboarding.hero.emailVerification.title", descriptionKey: "onboarding.hero.emailVerification.subtitle" },
    "phone-verification": { icon: Phone, titleKey: "onboarding.hero.phoneVerification.title", descriptionKey: "onboarding.hero.phoneVerification.subtitle" },
    "staff-profile-setup": { icon: UserCircle, titleKey: "onboarding.hero.staffProfileSetup.title", descriptionKey: "onboarding.hero.staffProfileSetup.subtitle" },
    "completed": { icon: CheckCircle, titleKey: "onboarding.title", descriptionKey: "onboarding.subtitle" },
};

function MainOnboardingContent({ redirectPath }: { redirectPath: string }) {
    const store = useOnboardingStore();
    const { t } = useTranslation(authNamespace);

    return (
        <Observer>
            {() => {
                const config = stepConfig[store.currentStep] || stepConfig["unknown"];

                // Handle completed step separately
                if (store.currentStep === "completed") {
                    return <CompletedView redirectPath={redirectPath} />;
                }

                return (
                    <StepCard
                        icon={config.icon}
                        title={t(config.titleKey)}
                        description={t(config.descriptionKey)}
                    >
                        <StepContent />
                    </StepCard>
                );
            }}
        </Observer>
    );
}

function StepContent() {
    const store = useOnboardingStore();

    return (
        <Observer>
            {() => {
                switch (store.currentStep) {
                    case "email-verification":
                        return <EmailVerificationView />;
                    case "phone-verification":
                        return <PhoneVerificationView />;
                    case "staff-profile-setup":
                        return <StaffProfileSetupView />;
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}
//#endregion

//#region CompletedView
function CompletedView({ redirectPath }: { redirectPath: string }) {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate(redirectPath, { replace: true });
        }, 2000);
        return () => clearTimeout(timer);
    }, [navigate, redirectPath]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
            <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="size-8 text-success" />
                </div>
                <h2 className="text-xl font-semibold text-strong mb-2">You're All Set!</h2>
                <p className="text-sm text-secondary mb-6">Your account is ready. Redirecting you now...</p>
                <Spinner className="size-5" />
            </div>
        </div>
    );
}
//#endregion
