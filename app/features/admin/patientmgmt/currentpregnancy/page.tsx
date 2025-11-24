import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
    AdminActionsGroup,
    AdminPageHeaderBar,
    AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { commonNamespace, pregnancyNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { cn } from "@/ui/utils/cn";
import { Baby, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { CurrentPregnancyContext, useCurrentPregnancyStore } from "./context";
import { CurrentPregnancyStore } from "./store";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";

export default function CurrentPregnancyPage() {
    const { patientId } = useParams<{ patientId: string }>();
    const storeRef = useRef<CurrentPregnancyStore | null>(null);
    const sessionStore = useSessionStore();
    const { t } = useTranslation([pregnancyNamespace, commonNamespace]);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new CurrentPregnancyStore({
            navigate,
            sessionStore,
            t,
            patientId: patientId ? parseInt(patientId) : undefined,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.loadState.isInit) {
            store.loadCurrentPregnancy();
        }
    }, []);

    const handleSave = async () => {
        await store.savePregnancy();
    };

    return (
        <CurrentPregnancyContext.Provider value={storeRef.current}>
            <AdminFixedMain>
                {/* Header */}
                <Observer>
                    {() => (
                        <AdminPageHeaderBar>
                            <AdminTitleGroup>
                                <AdminPageCrumb 
                                    title={t("current_pregnancy_page_title")} 
                                    icon={Baby} 
                                />
                            </AdminTitleGroup>

                            <AdminActionsGroup>
                                <Observer>
                                    {() => (
                                        <Button
                                            type="button"
                                            loading={store.saveState.isLoading}
                                            onClick={handleSave}
                                            disabled={store.saveState.isLoading}
                                        >
                                            {store.saveState.isLoading
                                                ? t("action_save_in_progress", { ns: commonNamespace })
                                                : t("action_save_changes", { ns: commonNamespace })}
                                        </Button>
                                    )}
                                </Observer>
                            </AdminActionsGroup>
                        </AdminPageHeaderBar>
                    )}
                </Observer>

                {/* Main Container */}
                <AdminScrollableContainer>
                    <Observer>
                        {() => {
                            if (store.loadState.isLoading) {
                                return (
                                    <div className="flex items-center justify-center py-12">
                                        <div className="text-muted-foreground">
                                            {t("loading_pregnancy_data", { ns: pregnancyNamespace })}
                                        </div>
                                    </div>
                                );
                            }

                            if (store.loadState.isError) {
                                return (
                                    <div className="flex items-center justify-center py-12">
                                        <div className="text-destructive">
                                            {store.loadState.error?.message || t("error_loading_data", { ns: commonNamespace })}
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                                    <form autoComplete="off" className="h-full">
                                        <div className={cn("space-y-5 p-5")}>
                                            <UnderDevelopmentBanner />
                                            <PregnancyDatesView />
                                        </div>
                                    </form>
                                </UnsavedChangesGuard>
                            );
                        }}
                    </Observer>
                </AdminScrollableContainer>
            </AdminFixedMain>
        </CurrentPregnancyContext.Provider>
    );
}

function PregnancyDatesView() {
    const store = useCurrentPregnancyStore();
    return (
        <DetailPanelCard>
            {/* <DetailPanelHeader> */}
                {/* <DetailPanelTitle>{store.t("section_pregnancy_dates")}</DetailPanelTitle> */}
            {/* </DetailPanelHeader> */}
            <DetailPanelContent className="p-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
                <DateFormField
                    id="input-lmp-date"
                    label={store.t("field_lmp_date_label")}
                    placeholder={store.t("field_lmp_date_placeholder")}
                    field={store.lmpDate}
                    className="lg:col-span-4"
                />
                <DateFormField
                    id="input-edd-date"
                    label={store.t("field_edd_date_label")}
                    placeholder={store.t("field_edd_date_placeholder")}
                    field={store.eddDate}
                    className="lg:col-span-4"
                />
                <DateFormField
                    id="input-scan-edd-date"
                    label={store.t("field_scan_edd_date_label")}
                    placeholder={store.t("field_scan_edd_date_placeholder")}
                    field={store.scanEddDate}
                    className="lg:col-span-4"
                />
                <DateFormField
                    id="input-pregnancy-end-date"
                    label={store.t("field_pregnancy_end_date_label")}
                    placeholder={store.t("field_pregnancy_end_date_placeholder")}
                    field={store.pregnancyEndDate}
                    className="lg:col-span-4"
                />
                <TextFormField
                    id="input-pregnancy-outcome"
                    label={store.t("field_pregnancy_outcome_label")}
                    placeholder={store.t("field_pregnancy_outcome_placeholder")}
                    field={store.pregnancyOutcome}
                    className="lg:col-span-8"
                />
            </DetailPanelContent>
        </DetailPanelCard>
    );
}