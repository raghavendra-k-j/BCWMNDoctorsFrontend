import { useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Observer } from "mobx-react-lite";
import { Baby, Calendar, Clock, Activity, Zap } from "lucide-react";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { useSessionStore } from "@/features/session/context";
import { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { PageError } from "@/features/common/shared/components/page-error";
import {
    FormCard,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent
} from "@/features/shared/components/card/form-card";
import { formatDate } from "@/core/utils/date-fmt";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";

/**
 * CurrentPregnancyPage - A read-only view of the patient's current pregnancy.
 * Fully responsive for mobile and true full-screen desktop views.
 */
export default function CurrentPregnancyPage() {
    const { t } = useTranslation([pregnancyNamespace]);
    const sessionStore = useSessionStore();
    const patientId = sessionStore.patientUser.userId;

    const storeRef = useRef<CurrentPregnancyStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new CurrentPregnancyStore({ t });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (patientId) {
            store.loadPregnancyData(patientId);
        }
    }, [patientId, store]);

    return (
        <AdminFixedMain>
            <AdminScrollableContainer>
                <div className="min-h-screen w-full">
                    <Observer>
                        {() => {
                            if (store.loadState.isLoading) {
                                return (
                                    <div className="flex items-center justify-center min-h-screen">
                                        <AdminPageLoader />
                                    </div>
                                );
                            }

                            if (store.loadState.isError) {
                                return (
                                    <div className="flex items-center justify-center min-h-screen p-4">
                                        <PageError
                                            error={store.loadState.error}
                                            onRetry={() =>
                                                patientId && store.loadPregnancyData(patientId)
                                            }
                                        />
                                    </div>
                                );
                            }

                            if (!store.pregnancyData) {
                                return (
                                    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8 text-center">
                                        <div className="space-y-4 max-w-md mx-auto">
                                            <div className="bg-primary-50 p-6 rounded-full inline-block">
                                                <Baby className="w-12 h-12 text-primary-500" />
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-800">
                                                {t("pregnancies_empty_no_data")}
                                            </h3>
                                            <p className="text-base text-slate-500">
                                                Your healthcare provider will update this section
                                                once your pregnancy is registered in our system.
                                            </p>
                                        </div>
                                    </div>
                                );
                            }

                            const pregnancy = store.pregnancyData;

                            return (
                                <>
                                    <AdminPageHeaderBar className="mb-6">
                                        < AdminTitleGroup >
                                            <AdminPageCrumb
                                                title="Current Obstetric Profile"
                                                variant="active"
                                                icon={Baby}
                                            />

                                        </AdminTitleGroup>
                                    </AdminPageHeaderBar>

                                    <div className="space-y-6 px-4 sm:px-6 lg:px-8 pb-8">
                                        {/*  Dates Card */}
                                        <FormCard>
                                            <FormSectionHeader>
                                                <FormSectionTitle className="flex items-center gap-2 text-base ">
                                                    <Calendar className="w-5 h-5" />
                                                    Pregnancy  Dates
                                                </FormSectionTitle>
                                            </FormSectionHeader>

                                            <FormSectionContent className="p-4 sm:p-6">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                                                    <DataField
                                                        label={t("field_lmp_date_label")}
                                                        value={
                                                            pregnancy.lmpDate
                                                                ? formatDate(
                                                                    new Date(pregnancy.lmpDate)
                                                                )
                                                                : "-"
                                                        }
                                                        icon={Clock}
                                                    />
                                                    <DataField
                                                        label={t("field_edd_date_label")}
                                                        value={
                                                            pregnancy.eddDate
                                                                ? formatDate(
                                                                    new Date(pregnancy.eddDate)
                                                                )
                                                                : "-"
                                                        }
                                                        icon={Zap}
                                                    />
                                                    <DataField
                                                        label={t("field_scan_edd_date_label")}
                                                        value={
                                                            pregnancy.scanEDD
                                                                ? formatDate(
                                                                    new Date(pregnancy.scanEDD)
                                                                )
                                                                : "-"
                                                        }
                                                        icon={Activity}
                                                    />
                                                    <DataField
                                                        label="Gestational Age"
                                                        value={store.gestationalAge.value || "-"}
                                                        icon={Clock}
                                                        highlight
                                                    />
                                                </div>
                                            </FormSectionContent>
                                        </FormCard>

                                        {/* Other Information Card */}
                                        <FormCard>
                                            <FormSectionHeader>
                                                <FormSectionTitle className="flex items-center gap-2 text-base ">
                                                    <Baby className="w-5 h-5" />
                                                    Other Information
                                                </FormSectionTitle>
                                            </FormSectionHeader>

                                            <FormSectionContent className="p-4 sm:p-6">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                                                    <DataField
                                                        label="Mode of Conception"
                                                        value={pregnancy.conceptionMode || "-"}
                                                    />
                                                    <DataField
                                                        label="Pregnancy Outcome"
                                                        value={pregnancy.outCome || "-"}
                                                    />
                                                    {pregnancy.endDate && (
                                                        <DataField
                                                            label="Pregnancy End Date"
                                                            value={formatDate(
                                                                new Date(pregnancy.endDate)
                                                            )}
                                                        />
                                                    )}
                                                </div>
                                            </FormSectionContent>
                                        </FormCard>
                                    </div>
                                </>
                            );
                        }}
                    </Observer>
                </div >
            </AdminScrollableContainer >
        </AdminFixedMain >
    );
}

function DataField({
    label,
    value,
    icon: Icon,
    highlight = false
}: {
    label: string;
    value: string;
    icon?: any;
    highlight?: boolean;
}) {
    return (
        <div className="flex flex-col space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
            </span>
            <div
                className={`
                    flex items-center gap-2.5 
                    p-3 
                    rounded-lg border 
                    transition-colors
                    ${highlight
                        ? "bg-primary-50 border-primary-100"
                        : "bg-slate-50 border-slate-100"}
                `}
            >
                {Icon && (
                    <Icon
                        className={`w-4 h-4 flex-shrink-0 ${highlight ? "text-primary-600" : "text-slate-400"
                            }`}
                    />
                )}
                <span
                    className={`text-sm sm:text-base font-medium break-words ${highlight ? "text-primary-900" : "text-slate-900"
                        }`}
                >
                    {value}
                </span>
            </div>
        </div>
    );
}
