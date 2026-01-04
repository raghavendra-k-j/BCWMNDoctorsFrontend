import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Skeleton } from "@/ui/components/skeleton/skeleton";
import { DataStatus } from "@/ui/utils/data-state";
import { ArrowRight, Check } from "lucide-react";
import { motion } from "motion/react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormCard, AuthPageError } from "../../components/auth-page-container";
import { useAccountSetupStore } from "../context";
import { SetupCompletedContext, SetupCompletedStore, useSetupCompletedStore } from "./store";


//#region Setup Completed Step View
/**
 * Orchestrates the setup completed step, managing store lifecycle.
 * Shows a success message and redirects the user after a countdown.
 */
export function SetupCompletedView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    // Store Creation
    const store = useMemo(() => new SetupCompletedStore({
        accountSetupStore: accountSetupStore,
        t: t,
    }), [accountSetupStore]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <SetupCompletedContext.Provider value={store}>
            <AuthFormCard>
                <Observer>
                    {() => {
                        const initDataState = store.initDataState;
                        switch (initDataState.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return <SetupCompletedSkeleton />;
                            case DataStatus.ERROR:
                                return (
                                    <AuthPageError
                                        appError={initDataState.error}
                                        onRetry={() => store.recomputeStatus()}
                                    />
                                );
                            case DataStatus.LOADED:
                                return <SetupCompletedContent />;
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </AuthFormCard>
        </SetupCompletedContext.Provider>
    );
}
//#endregion


//#region Setup Completed Content
/**
 * Renders the success message with centered icon, title, and description.
 */
function SetupCompletedContent() {
    const store = useSetupCompletedStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <div className="flex flex-col items-center text-center py-4">
                    {/* Success Icon with Animation */}
                    <motion.div
                        className="mb-6 p-4 rounded-full bg-success/10"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                            delay: 0.1
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 15,
                                delay: 0.3
                            }}
                        >
                            <Check className="size-12 text-success" strokeWidth={3} />
                        </motion.div>
                    </motion.div>

                    {/* Title */}
                    <motion.h2
                        className="text-2xl font-bold tracking-tight text-default mb-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.3 }}
                    >
                        {t("setupCompleted.title", { ns: authNamespace })}
                    </motion.h2>

                    {/* Description */}
                    <motion.p
                        className="text-secondary mb-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.3 }}
                    >
                        {t("setupCompleted.description", { ns: authNamespace })}
                    </motion.p>

                    {/* Redirect Message with Countdown */}
                    <motion.p
                        className="text-sm text-tertiary mb-8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.3 }}
                    >
                        {t("setupCompleted.redirectMessage", { ns: authNamespace, countdown: store.redirectCountdown })}
                    </motion.p>

                    {/* Action Button */}
                    <motion.div
                        className="w-full flex justify-center"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7, duration: 0.3 }}
                    >
                        <Button
                            type="button"
                            size="lg"
                            className="w-full max-w-xs"
                            onClick={() => store.navigateToRedirectPath()}
                        >
                            {t("setupCompleted.action", { ns: authNamespace })}
                            <ArrowRight className="size-4" />
                        </Button>
                    </motion.div>
                </div>
            )}
        </Observer>
    );
}
//#endregion


//#region Setup Completed Skeleton
/**
 * Skeleton loading state that mimics the SetupCompletedContent layout.
 * Shows shimmer effect while the refresh API is being called.
 */
function SetupCompletedSkeleton() {
    return (
        <div className="flex flex-col items-center text-center py-4">
            {/* Success Icon Skeleton */}
            <div className="mb-6 p-4 rounded-full bg-neutral-100">
                <Skeleton className="size-12 rounded-full" />
            </div>

            {/* Title Skeleton */}
            <Skeleton className="h-7 w-48 mb-3" />

            {/* Description Skeleton */}
            <Skeleton className="h-5 w-64 mb-2" />

            {/* Redirect Message Skeleton */}
            <Skeleton className="h-4 w-52 mb-8" />

            {/* Action Button Skeleton */}
            <Skeleton className="h-11 w-full max-w-xs rounded-md" />
        </div>
    );
}
//#endregion
