import { useSessionStore } from "@/features/session/context";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { AccountSetupHero, AuthDefaultCenteredPage, AuthPageContainer, AuthPageError, AuthPageLoader } from "../components/auth-page-components";
import { ChangePasswordStepView } from "./change-password/view";
import { ConsentStepView } from "./consent/view";
import { AccountSetupContext, useAccountSetupStore } from "./context";
import { DoctorProfileStepView } from "./doctor-profile/view";
import { EmailVerificationStepView } from "./email-verification/view";
import { AccountSetupStep } from "./models";
import { SetupCompletedView } from "./setup-completed/view";
import { AccountSetupStore } from "./store";

//#region Account Setup Page
export default function AccountSetupPage() {
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const [searchParams, setSearchParams] = useSearchParams();

    // If not logged in redirect to site home page
    if (!sessionStore.isLoggedIn) {
        return <Navigate to={siteHomeRoute} replace />;
    }
    const currentUser = sessionStore.currentUser;

    // Get the default redirect based on user type
    const redirectPath = getRedirectPath(searchParams, getUserHomeRoute(currentUser.userType));

    // Check if reset-account-setup is requested via query parameter
    // Used for testing account reset flow by calling the reset API
    const shouldResetAccountSetup = searchParams.get('reset-account-setup') === 'true';

    // Store Creation
    const store = useMemo(() => new AccountSetupStore({
        navigate: navigate,
        sessionStore: sessionStore,
        t: t,
        shouldResetAccountSetup: shouldResetAccountSetup,
        onResetComplete: () => {
            const newParams = new URLSearchParams(searchParams);
            newParams.delete('reset-account-setup');
            setSearchParams(newParams, { replace: true });
        },
    }), []);

    // Set redirect path
    useEffect(() => {
        store.setRedirectPath(redirectPath);
    }, [store, redirectPath]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AccountSetupContext.Provider value={store}>
            <Observer>
                {() => {
                    const initDataState = store.initDataState;
                    switch (initDataState.state) {
                        case DataStatus.INIT:
                        case DataStatus.LOADING:
                            return (<AuthDefaultCenteredPage>
                                <AuthPageLoader />
                            </AuthDefaultCenteredPage>);
                        case DataStatus.ERROR: {
                            const appError = initDataState.error;
                            return (<AuthDefaultCenteredPage>
                                <AuthPageError
                                    appError={appError}
                                    onRetry={() => store.loadInitData()}
                                />
                            </AuthDefaultCenteredPage>);
                        }
                        case DataStatus.LOADED:
                            return (<MainStepView />);
                        default:
                            return null;
                    }
                }}
            </Observer>
        </AccountSetupContext.Provider>
    );
}
//#endregion


//#region Main Step View
function getHeroStepType(step: AccountSetupStep): import("../components/auth-page-components").AccountSetupStepType {
    switch (step) {
        case AccountSetupStep.CONSENT_ACCEPTANCE:
            return 'consent';
        case AccountSetupStep.PASSWORD_CHANGE:
            return 'passwordChange';
        case AccountSetupStep.PHONE_VERIFICATION:
            return 'phoneVerification';
        case AccountSetupStep.EMAIL_VERIFICATION:
            return 'emailVerification';
        case AccountSetupStep.STAFF_PROFILE_SETUP:
            return 'staffProfileSetup';
        case AccountSetupStep.DOCTOR_PROFILE_SETUP:
            return 'doctorProfileSetup';
        case AccountSetupStep.SETUP_COMPLETED:
        default:
            return 'setupCompleted';
    }
}

export function MainStepView() {
    const store = useAccountSetupStore();
    return (
        <Observer>
            {() => {
                const currentStep = store.computeCurrentStep();
                const heroStepType = getHeroStepType(currentStep);
                return (
                    <AuthPageContainer>
                        <AccountSetupHero step={heroStepType} />
                        {(() => {
                            switch (currentStep) {
                                case AccountSetupStep.CONSENT_ACCEPTANCE:
                                    return <ConsentStepView />;
                                case AccountSetupStep.PASSWORD_CHANGE:
                                    return <ChangePasswordStepView />;
                                case AccountSetupStep.EMAIL_VERIFICATION:
                                    return <EmailVerificationStepView />;
                                case AccountSetupStep.DOCTOR_PROFILE_SETUP:
                                    return <DoctorProfileStepView />;
                                case AccountSetupStep.SETUP_COMPLETED:
                                    return <SetupCompletedView />;
                                default:
                                    return null;
                            }
                        })()}
                    </AuthPageContainer>
                );
            }}
        </Observer>
    );
}
//#endregion
