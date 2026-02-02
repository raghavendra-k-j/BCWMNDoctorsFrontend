import React, { useState } from "react";
import { Observer } from "mobx-react-lite";
import { PatientConsultationStore } from "../store";
import { ConsultationTabs } from "../tabs";
import { FormCard } from "@/features/shared/components/card/form-card";
import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { VisitFormView } from "./visit-form-view";
import { TestsScansView } from "./tests-scans-view";
import { PrescriptionsView } from "./prescriptions-view";

export function ConsultationDetailContent({ store, t }: { store: PatientConsultationStore, t: any }) {
    const [activeTab, setActiveTab] = useState<'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment'>('form');

    return (
        <Observer>
            {() => {
                if (store.detailLoadState.isLoading) {
                    return (
                        <div className="flex justify-center items-center h-64">
                            <p className="text-slate-500 text-sm">{t("loadingDetails")}</p>
                        </div>
                    );
                }

                if (store.detailLoadState.isError) {
                    return (
                        <div className="flex justify-center items-center h-64">
                            <div className="text-center">
                                <p className="text-red-600 font-semibold mb-2 text-sm">{t("errorLoading")}</p>
                                <p className="text-xs text-slate-500">
                                    {store.detailLoadState.error?.message || t("unknownError")}
                                </p>
                            </div>
                        </div>
                    );
                }

                if (!store.selectedConsultation) {
                    return null;
                }

                return (
                    <AdminFixedContainer>
                        {/* Tabs Navigation - Mobile Responsive */}
                        <ConsultationTabs activeTab={activeTab} setActiveTab={setActiveTab} />

                        {/* Tab Content */}
                        {activeTab === 'form' && (
                            <div className="p-3 sm:p-6">
                                <FormCard className="h-[calc(100vh-240px)] sm:h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                                    <VisitFormView consultation={store.selectedConsultation} t={t} />
                                </FormCard>
                            </div>
                        )}

                        {activeTab === 'TestsScansSection' && (
                            <div className="p-3 sm:p-6">
                                <FormCard className="h-[calc(100vh-240px)] sm:h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                                    <TestsScansView consultation={store.selectedConsultation} t={t} />
                                </FormCard>
                            </div>
                        )}

                        {activeTab === 'prescriptions' && (
                            <div className="p-3 sm:p-6">
                                <FormCard className="h-[calc(100vh-240px)] sm:h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                                    <PrescriptionsView consultation={store.selectedConsultation} t={t} />
                                </FormCard>
                            </div>
                        )}
                    </AdminFixedContainer>
                );
            }}
        </Observer>
    );
}
