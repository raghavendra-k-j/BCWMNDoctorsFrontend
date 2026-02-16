import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import { CurrentPregnancyContext } from "@/features/admin/patientmgmt/currentpregnancy/context";
import { usePatientDetailsStore } from "../details/context";
import { Observer } from "mobx-react-lite";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextField } from "@/ui/components/text-field/text-field";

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
                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Current Pregnancy Details</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <DateFormField
                                    id="overview-lmp-date"
                                    label={t("field_lmp_date_label")}
                                    field={store.lmpDate}
                                    disabled={true}
                                />
                                <DateFormField
                                    id="overview-edd-date"
                                    label={t("field_edd_date_label")}
                                    field={store.eddDate}
                                    disabled={true}
                                />
                                <DateFormField
                                    id="overview-scan-edd-date"
                                    label={t("field_scan_edd_date_label")}
                                    field={store.scanEddDate}
                                    disabled={true}
                                />
                                <TextField
                                    id="overview-gestational-age"
                                    label="Gestational Age"
                                    field={store.gestationalAge as any}
                                    disabled={true}
                                    placeholder="-"
                                />
                            </div>
                        </DetailPanelContent>
                    </DetailPanelCard>
                )}
            </Observer>
        </CurrentPregnancyContext.Provider>
    );
};
