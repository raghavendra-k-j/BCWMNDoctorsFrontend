import { authNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DataStatus } from "@/ui/utils/data-state";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AuthMainContainer, AuthPageError, AuthPageLoader } from "../../components/auth-page-components";
import { useAccountSetupStore } from "../context";
import { SetupCompletedContext, SetupCompletedStore, useSetupCompletedStore } from "./store";

//#region Setup Completed View
export function SetupCompletedView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace]);

    const store = useMemo(() => new SetupCompletedStore({
        accountSetupStore: accountSetupStore,
    }), [accountSetupStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AuthMainContainer className="flex items-center justify-center">
            <SetupCompletedContext.Provider value={store}>
                <Observer>
                    {() => {
                        const initDataState = store.initDataState;
                        switch (initDataState.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return <AuthPageLoader />;
                            case DataStatus.ERROR: {
                                const appError = initDataState.error;
                                return (
                                    <AuthPageError
                                        appError={appError}
                                        onRetry={() => store.recomputeStatus()}
                                    />
                                );
                            }
                            case DataStatus.LOADED:
                                return <SetupCompletedContent />;
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </SetupCompletedContext.Provider>
        </AuthMainContainer>
    );
}
//#endregion


//#region Setup Completed Content
function SetupCompletedContent() {
    const store = useSetupCompletedStore();
    const { t } = useTranslation([authNamespace]);
    const [countdown, setCountdown] = useState(3);

    // Countdown timer and auto-redirect
    useEffect(() => {
        const interval = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    store.accountSetupStore.navigateToRedirectPath();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [store]);

    return (
        <div className="flex flex-col items-center text-center max-w-md px-6 py-12">
            {/* Success Icon */}
            <div className="mb-6 p-4 rounded-full bg-success/10">
                <CheckCircle2 className="size-16 text-success" />
            </div>

            {/* Title */}
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight mb-3">
                {t("setupCompleted.title")}
            </h1>

            {/* Description */}
            <p className="text-base text-muted-foreground mb-8">
                {t("setupCompleted.description")}
            </p>

            {/* Redirect Countdown */}
            <p className="text-sm text-muted-foreground/70 mb-6">
                Redirecting in <span className="font-semibold text-primary">{countdown}</span> seconds...
            </p>

            {/* Action Button */}
            <Button
                size="lg"
                className="min-w-48"
                onClick={() => store.accountSetupStore.navigateToRedirectPath()}
            >
                {t("setupCompleted.action")}
                <ArrowRight className="size-4" />
            </Button>
        </div>
    );
}
//#endregion

