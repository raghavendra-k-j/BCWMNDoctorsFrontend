import { AlertCircle, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { apptBaseNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { useApptPayStore } from "../context";
import { Observer } from "mobx-react-lite";

/** Failure state view - shows when payment fails or error occurs */
export function PayFailureView() {
    const { t } = useTranslation([apptBaseNamespace, baseNamespace]);
    const store = useApptPayStore();

    const handleRetry = () => {
        store.retry();
    };

    return (
        <div className="flex flex-col items-center justify-center gap-4 py-8">
            <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10">
                <AlertCircle className="size-8 text-destructive" />
            </div>
            <div className="text-center">
                <h3 className="text-lg font-semibold text-strong">
                    {t("pay.failureTitle")}
                </h3>
                <Observer>
                    {() => (
                        <p className="mt-1 max-w-xs text-sm text-secondary">
                            {store.failurePayload?.description ?? 
                             store.errorMessage ?? 
                             t("pay.failureDescription")}
                        </p>
                    )}
                </Observer>
            </div>
            <Button onClick={handleRetry} variant="primary-outlined" size="sm">
                <RefreshCw className="size-4" />
                {t("actions.retry", { ns: baseNamespace })}
            </Button>
        </div>
    );
}
