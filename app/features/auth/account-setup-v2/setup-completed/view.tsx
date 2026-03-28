import { authNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ArrowRight, Check } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useAccountSetupV2Store } from "../store";
import { SetupCompletedContext, SetupCompletedStore, useSetupCompletedStore } from "./store";


//#region Setup Completed Step View
export function SetupCompletedStepView() {
    const accountSetupV2Store = useAccountSetupV2Store();
    const { t } = useTranslation([authNamespace]);

    // Store Creation
    const store = useMemo(() => new SetupCompletedStore({
        accountSetupV2Store: accountSetupV2Store,
        t: t,
    }), [accountSetupV2Store, t]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <SetupCompletedContext.Provider value={store}>
            <SetupCompletedContent />
        </SetupCompletedContext.Provider>
    );
}
//#endregion


//#region Setup Completed Content
function SetupCompletedContent() {
    const store = useSetupCompletedStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <div className="flex flex-col items-center text-center py-4">
                    {/* Success Icon with Animation */}
                    <motion.div
                        className="mb-6 p-4 rounded-full"
                        style={{ backgroundColor: "var(--color-success-50)" }}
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
                            <Check className="size-12" style={{ color: "var(--color-success)" }} strokeWidth={3} />
                        </motion.div>
                    </motion.div>

                    {/* Title */}
                    <motion.h2
                        className="text-2xl font-bold tracking-tight text-default mb-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.3 }}
                    >
                        {t("accountSetup.completedState.title", { ns: authNamespace })}
                    </motion.h2>

                    {/* Description */}
                    <motion.p
                        className="text-secondary mb-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.3 }}
                    >
                        {t("accountSetup.completedState.description", { ns: authNamespace })}
                    </motion.p>

                    {/* Redirect Message with Countdown */}
                    <motion.p
                        className="text-sm text-tertiary mb-8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.3 }}
                    >
                        {t("accountSetup.completedState.redirectMessage", { ns: authNamespace, countdown: store.redirectCountdown })}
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
                            {t("accountSetup.completedState.actions.continue", { ns: authNamespace })}
                            <ArrowRight className="size-4" />
                        </Button>
                    </motion.div>
                </div>
            )}
        </Observer>
    );
}
//#endregion
