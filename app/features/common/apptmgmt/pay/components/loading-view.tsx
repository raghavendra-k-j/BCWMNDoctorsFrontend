import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { useApptPayStore } from "../context";
import { Observer } from "mobx-react-lite";
import { ApptPayPageState } from "../models";

/** Loading state view - shows spinner while loading data or syncing */
export function PayLoadingView() {
    const { t } = useTranslation(apptBaseNamespace);
    const store = useApptPayStore();

    return (
        <div className="flex flex-col items-center justify-center gap-4 py-8">
            <Loader2 className="size-8 animate-spin text-primary" />
            <Observer>
                {() => (
                    <p className="text-sm text-secondary">
                        {store.pageState === ApptPayPageState.SYNCING
                            ? t("pay.syncingTitle")
                            : t("pay.loadingTitle")}
                    </p>
                )}
            </Observer>
        </div>
    );
}
