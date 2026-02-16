import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import { CurrentPregnancyContext } from "@/features/admin/patientmgmt/currentpregnancy/context";
import { usePatientDetailsStore } from "../details/context";
import { Observer } from "mobx-react-lite";
import { formatDate } from "@/core/utils/date-fmt";

export const CurrentPregnancyOverview = () => {
    const { t } = useTranslation([pregnancyNamespace]);
    const patientDetailsStore = usePatientDetailsStore();
    const patientId = patientDetailsStore.patientId;

    const store = useMemo(() => new CurrentPregnancyStore({ t }), [t]);

    useEffect(() => {
        if (patientId) {
            store.loadPregnancyData(patientId);
        }
    }, [patientId, store]);

    return (
        <CurrentPregnancyContext.Provider value={store}>
            <Observer>
                {() => (
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap gap-4">
                            <div className="flex items-center gap-2 text-sm bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
                                <span className="font-semibold text-slate-600">
                                    {t("field_lmp_date_label")}:
                                </span>
                                <span className="font-bold text-slate-900">
                                    {store.lmpDate?.value instanceof Date
                                        ? formatDate(store.lmpDate.value)
                                        : store.lmpDate?.value || "-"}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm bg-green-50 px-4 py-2 rounded-lg border border-green-100">
                                <span className="font-semibold text-slate-600">
                                    {t("field_edd_date_label")}:
                                </span>
                                <span className="font-bold text-slate-900">
                                    {store.eddDate?.value instanceof Date
                                        ? formatDate(store.eddDate.value)
                                        : store.eddDate?.value || "-"}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm bg-purple-50 px-4 py-2 rounded-lg border border-purple-100">
                                <span className="font-semibold text-slate-600">
                                    {t("field_scan_edd_date_label")}:
                                </span>
                                <span className="font-bold text-slate-900">
                                    {store.scanEddDate?.value instanceof Date
                                        ? formatDate(store.scanEddDate.value)
                                        : store.scanEddDate?.value || "-"}
                                </span>
                            </div>
                        </div>
                        
                    </div>
                )}
            </Observer>
        </CurrentPregnancyContext.Provider>
    );
};
