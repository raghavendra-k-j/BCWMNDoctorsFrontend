import { facilityConfig } from "@/core/config/facility-config";
import { useSessionStore } from "@/features/session/context";
import { authNamespace, commonNamespace } from "@/i18n/namespaces";
import { AppErrorModal } from "@/ui/components/alert-dialog/app-error-modal";
import { Button } from "@/ui/components/button";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { Spinner } from "@/ui/components/spinner";
import { AlertCircle, ArrowRight, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { AuthCardHeader, AuthHeroContent, SplitAuthContainer } from "../components/auth-container";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { SessionConflict } from "../components/session-conflict";
import { AccountSetupContext, useAccountSetupContext } from "./context";
import { AccountSetupStore } from "./store";

function NoParamsView() {
    const { t } = useTranslation(authNamespace);
    return (
        <div className="w-full max-w-[400px] mx-auto">
            <div className="flex flex-col items-center justify-center py-6 gap-4 text-center">
                <div className="p-3 rounded-full bg-destructive/10">
                    <AlertCircle className="size-8 text-destructive" />
                </div>
                <div className="space-y-1">
                    <h3 className="font-semibold text-strong text-lg">
                        {t("accountSetup.states.invalid.title")}
                    </h3>
                    <p className="text-secondary text-sm">
                        {t("accountSetup.states.invalid.description")}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function AccountSetupPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, commonNamespace]);

    const token = searchParams.get("token");
    const facilityIdParam = searchParams.get("facilityId");
    const facilityId = facilityIdParam 
        ? parseInt(facilityIdParam, 10) 
        : Number(facilityConfig.facilityId);

    const heroContent = (
        <AuthHeroContent
            title={t("accountSetup.hero.title", { ns: authNamespace })}
            subtitle={t("accountSetup.hero.subtitle", { ns: authNamespace })}
            icon={ShieldCheck}
        />
    );

    if (!token) {
        return (
            <SplitAuthContainer hero={heroContent}>
                <NoParamsView />
            </SplitAuthContainer>
        );
    }

    const store = useMemo(() => new AccountSetupStore({
        token,
        facilityId,
        navigate,
        sessionStore,
        t,
    }), [token, facilityId]);

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (
        <AccountSetupContext.Provider value={store}>
            <SplitAuthContainer hero={heroContent}>
                <SetupMainContent />
            </SplitAuthContainer>
        </AccountSetupContext.Provider>
    );
}

function SetupMainContent() {
    return (
        <Observer>
            {() => {
                const store = useAccountSetupContext();
                const sessionStore = useSessionStore();
                const state = store.initState;

                if (state.isLoading) {
                    return <LoadingView />;
                }

                if (state.isError) {
                    return <ErrorView />;
                }

                if (state.isLoaded) {
                    if (store.isUserMismatch) {
                        return (
                            <SessionConflict
                                currentRoleLabel={sessionStore.currentUser.fullName || "User"}
                                targetRoleLabel={store.tokenData?.name || "Account Setup"}
                                onLogout={() => sessionStore.logout()}
                            />
                        );
                    }
                    if (store.isSetupCompleted) {
                        return <SetupCompletedView />;
                    }
                    if (store.isTokenExpired) {
                        return <TokenExpiredView />;
                    }
                    return <SetupFormView />;
                }

                return null;
            }}
        </Observer>
    );
}

function LoadingView() {
    const { t } = useTranslation(authNamespace);
    return (
        <div className="w-full max-w-[400px] mx-auto">
            <div className="flex flex-col items-center justify-center py-10 gap-4">
                <Spinner className="size-8 text-primary" />
                <p className="text-secondary text-sm">{t("accountSetup.states.loading.title")}</p>
            </div>
        </div>
    );
}

function ErrorView() {
    const store = useAccountSetupContext();
    const { t } = useTranslation(authNamespace);

    return (
        <div className="w-full max-w-[400px] mx-auto">
            <div className="flex flex-col items-center justify-center py-6 gap-4 text-center">
                <div className="p-3 rounded-full bg-destructive/10">
                    <AlertCircle className="size-8 text-destructive" />
                </div>
                <div className="space-y-1">
                    <h3 className="font-semibold text-strong text-lg">{t("accountSetup.states.error.title")}</h3>
                    <p className="text-secondary text-sm">
                        {store.initState.error?.message ?? t("accountSetup.states.error.description")}
                    </p>
                </div>
                <Button variant="outline" onClick={() => store.loadTokenDetails()}>
                    {t("actions.tryAgain")}
                </Button>
            </div>
        </div>
    );
}

function TokenExpiredView() {
    const { t } = useTranslation(authNamespace);
    return (
        <div className="w-full max-w-[400px] mx-auto">
            <div className="flex flex-col items-center justify-center py-6 gap-4 text-center">
                <div className="p-3 rounded-full bg-warning-100">
                    <Clock className="size-8 text-warning-600" />
                </div>
                <div className="space-y-2">
                    <h3 className="font-semibold text-strong text-lg">{t("accountSetup.states.expired.title")}</h3>
                    <p className="text-secondary text-sm">
                        {t("accountSetup.states.expired.description")}
                    </p>
                </div>
            </div>
        </div>
    );
}

function SetupCompletedView() {
    const store = useAccountSetupContext();
    const { t } = useTranslation(authNamespace);
    const data = store.tokenData!;
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();

    // Preserve the redirect param if it exists, so the user is taken to their intended destination after login
    const redirectPath = getRedirectPath(searchParams, "");
    const loginBase = data.userType.isStaff ? "/admin-login" : "/patient-login";
    
    const loginPath = redirectPath 
        ? `${loginBase}?redirect=${encodeURIComponent(redirectPath)}`
        : loginBase;

    return (
        <div className="w-full max-w-[400px] mx-auto">
            <div className="flex flex-col items-center justify-center py-6 gap-4 text-center">
                <div className="p-3 rounded-full bg-success-100">
                    <CheckCircle2 className="size-8 text-success-600" />
                </div>
                <div className="space-y-2">
                    <h3 className="font-semibold text-strong text-lg">{t("accountSetup.states.completed.title")}</h3>
                    <p className="text-secondary text-sm">
                        <Trans
                            t={t}
                            i18nKey="accountSetup.states.completed.description"
                            values={{ name: data.name }}
                            components={{ strong: <span className="font-semibold text-strong" /> }}
                        />
                    </p>
                </div>
                <Button size="lg" className="w-full mt-2" onClick={() => navigate(loginPath)}>
                    {t("actions.goToLogin")}
                    <ArrowRight className="size-4 ml-1" />
                </Button>
            </div>
        </div>
    );
}



function SetupFormView() {
    const store = useAccountSetupContext();
    const { t } = useTranslation(authNamespace);
    const data = store.tokenData!;

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.completeSetup();
    };

    return (
        <div className="w-full max-w-[400px] mx-auto">
            <AuthCardHeader
                title={t("accountSetup.title")}
                description={t("accountSetup.description")}
            />

            <form className="flex flex-col gap-4" onSubmit={onSubmit}>
                <PasswordFormField
                    id="input-password"
                    label={t("accountSetup.fields.newPassword.label")}
                    placeholder={t("accountSetup.fields.newPassword.placeholder")}
                    field={store.passwordField}
                    autoComplete="new-password"
                    required
                />

                <PasswordFormField
                    id="input-confirm-password"
                    label={t("accountSetup.fields.confirmPassword.label")}
                    placeholder={t("accountSetup.fields.confirmPassword.placeholder")}
                    field={store.confirmPasswordField}
                    autoComplete="new-password"
                    required
                />



                <div className="pt-1">
                    <Observer>
                        {() => (
                            <CheckboxItem
                                id="checkbox-tac"
                                checked={store.tacAccepted}
                                onCheckedChange={(checked) => store.setTacAccepted(!!checked)}
                                label={
                                    <span className="text-sm">
                                        {t("legal.tacAccept")}{" "}
                                        <a
                                            href={facilityConfig.legalLinks.termsOfService}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-primary underline hover:no-underline"
                                        >
                                            {t("legal.tacFull")}
                                        </a>
                                    </span>
                                }
                            />
                        )}
                    </Observer>
                </div>

                <Observer>
                    {() => (
                        <Button
                            type="submit"
                            size="lg"
                            disabled={store.submitState.isLoading}
                            className="mt-1"
                        >
                            {store.submitState.isLoading
                                ? t("actions.settingUp")
                                : t("actions.completeSetup")}
                            <ArrowRight className="size-4 ml-1" />
                        </Button>
                    )}
                </Observer>
            </form>

            <Observer>
                {() => (
                    <AppErrorModal
                        open={store.submitState.isError || store.submitState.isLoading}
                        onOpenChange={(open) => !open && store.dismissError()}
                        error={store.submitState.isError ? store.submitState.error : null}
                        onRetry={() => store.retryLastAction()}
                        onDismiss={() => store.dismissError()}
                    />
                )}
            </Observer>
        </div>
    );
}
