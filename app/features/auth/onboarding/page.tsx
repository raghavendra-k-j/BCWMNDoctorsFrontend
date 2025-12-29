import { useSessionStore } from "@/features/session/context";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { AuthPageError } from "../components/auth-container";
import { AuthPageLoader } from "../components/auth-page-components";
import { OnboardingLayout } from "./components/onboarding-layout";
import { OnboardingContext, OnboardingStore, useOnboardingStore } from "./store";
import { PhoneVerificationView } from "./phone-verification/view";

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

    const store = useMemo(() => new OnboardingStore({
        sessionStore: sessionStore,
        navigate: navigate,
        t: t
    }), []);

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
                        switch (store.initDataState.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return <AuthPageLoader />;
                            case DataStatus.LOADED: {
                                if (store.onboardingStatus.onboardingCompleted) {
                                    return (<Navigate to={redirectPath} replace />);
                                }
                                return (<MainOnboardingContent />);
                            }
                            case DataStatus.ERROR: {
                                const appError = store.initDataState.error;
                                return (<AuthPageError
                                    appError={appError}
                                    onRetry={() => store.loadInitData()}
                                />);
                            }
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </OnboardingLayout>
        </OnboardingContext.Provider>
    );
}
//#endregion


//#region MainOnboardingContent
function MainOnboardingContent() {
    const store = useOnboardingStore();
    const { t } = useTranslation(authNamespace);
    return (
        <Observer>
            {() => {
                switch (store.currentStep) {
                    case "completed":
                        return (<div>Completed</div>);
                    case "email-verification":
                        return (<div>Email Verification</div>);
                    case "phone-verification":
                        return (<PhoneVerificationView />);
                    case "staff-profile-setup":
                        return (<div>Staff Profile Setup</div>);
                    default:
                        return (<div>Unknown</div>);
                }
            }}
        </Observer>
    );
}
//#endregion