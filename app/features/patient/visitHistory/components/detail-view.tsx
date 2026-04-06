import React, { useState } from "react";
import { Observer } from "mobx-react-lite";
import { PatientConsultationStore } from "../store";
import { ConsultationTabs } from "../tabs";
import { FormCard } from "@/features/shared/components/card/form-card";
import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { VisitFormView, MobileVisitFormView } from "./visit-form-view";
import { TestsScansView, MobileTestsScansView } from "./tests-scans-view";
import { PrescriptionsView } from "./prescriptions-view";

export function ConsultationDetailContent({ store, t }: { store: PatientConsultationStore, t: any }) {
    const [activeTab, setActiveTab] = useState<'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment'>('form');

    return (
        <Observer>
            {() => {
                if (store.detailLoadState.isLoading) {
                    return (
                        <div className="flex justify-center items-center h-64">
                            <p className="text-slate-500 text-sm">{t("loading.details")}</p>
                        </div>
                    );
                }

                if (store.detailLoadState.isError) {
                    return (
                        <div className="flex justify-center items-center h-64">
                            <div className="text-center">
                                <p className="text-red-600 font-semibold mb-2 text-sm">{t("error.loading")}</p>
                                <p className="text-xs text-slate-500">
                                    {store.detailLoadState.error?.message || t("unknown.error")}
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

                        {activeTab === 'form' && (
                            <div className="p-3 pb-20 sm:pb-6 sm:p-6 flex-1 min-h-0">
                                <div className="h-full overflow-y-auto scrollbar-hide">
                                    <div className="sm:hidden">
                                        <MobileVisitFormView consultation={store.selectedConsultation} t={t} />
                                    </div>
                                    <div className="hidden sm:block">
                                        <VisitFormView consultation={store.selectedConsultation} t={t} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'TestsScansSection' && (
                            <div className="p-3 pb-20 sm:pb-6 sm:p-6 flex-1 min-h-0">
                                <div className="h-full overflow-y-auto scrollbar-hide">
                                    <div className="sm:hidden">
                                        <MobileTestsScansView consultation={store.selectedConsultation} t={t} />
                                    </div>
                                    <div className="hidden sm:block">
                                        <TestsScansView consultation={store.selectedConsultation} t={t} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'prescriptions' && (
                            <div className="p-3 pb-20 sm:pb-6 sm:p-6 flex-1 min-h-0">
                                <FormCard className="h-full overflow-y-auto scrollbar-hide">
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
