import React from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Eye, Printer } from "lucide-react";
import {
    AdminPageHeaderBar,
    AdminTitleGroup,
    AdminActionsGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { PatientConsultationStore } from "../store";
import { formatDate } from "@/core/utils/date-fmt";
import { useSessionStore } from "@/features/session/context";
import { Button } from "@/ui/components/button";

export function VisitHistoryDetailHeader({
    store,
    t,
    onBack
}: {
    store: PatientConsultationStore;
    t: any;
    onBack: () => void;
}) {
    const sessionStore = useSessionStore();
    return (
        <Observer>
            {() => (
                <AdminPageHeaderBar>
                    <AdminTitleGroup className="flex-wrap">
                        <div className="flex items-center">
                            <AdminPageCrumb
                                title={t("page.title")}
                                variant="inactive"
                                icon={FileText}
                                onClick={onBack}
                            />
                            <span className="text-slate-400 mx-2">/</span>
                            <AdminPageCrumb
                                title={`${t("visit")} (${store.currentVisitId})`}
                                variant="active"
                                icon={Eye}
                            />
                        </div>
                        {store.selectedConsultation && (
                            <div className="flex flex-col sm:flex-row items-start sm:items-center text-sm text-muted-foreground mt-2 sm:mt-0 sm:ml-6 gap-2 sm:gap-6 w-full sm:w-auto">
                                <span className="flex items-center gap-2">
                                    <span className="text-xs sm:text-sm">{t("seen.by")}</span>
                                    <span className="font-medium text-foreground text-xs sm:text-sm">{store.selectedConsultation.doctorName || '-'}</span>
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="text-xs sm:text-sm">{t("visit.date")}:</span>
                                    <span className="font-medium text-foreground text-xs sm:text-sm">{formatDate(new Date(store.selectedConsultation.visitDate))}</span>
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="text-xs sm:text-sm">Type:</span>
                                    <span className="font-medium text-foreground text-xs sm:text-sm">{store.selectedConsultation.visitType || '-'}</span>
                                </span>
                                {store.selectedConsultation.lmp && (
                                    <span className="flex items-center gap-2">
                                        <span className="text-xs sm:text-sm">LMP:</span>
                                        <span className="font-medium text-foreground text-xs sm:text-sm">{formatDate(new Date(store.selectedConsultation.lmp))}</span>
                                    </span>
                                )}
                                {store.selectedConsultation.scanEdd && (
                                    <span className="flex items-center gap-2">
                                        <span className="text-xs sm:text-sm">Scan EDD:</span>
                                        <span className="font-medium text-foreground text-xs sm:text-sm">{formatDate(new Date(store.selectedConsultation.scanEdd))}</span>
                                    </span>
                                )}
                            </div>
                        )}
                    </AdminTitleGroup>

                    <AdminActionsGroup className="flex-1 justify-end">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                if (store.currentVisitId) {
                                    store.printConsultation(
                                        store.currentVisitId,
                                        sessionStore.patientUser.fullName
                                    );
                                }
                            }}
                            className="flex items-center gap-2"
                        >
                            <Printer className="w-4 h-4" />
                            <span>{t("print")}</span>
                        </Button>
                    </AdminActionsGroup>
                </AdminPageHeaderBar>
            )}
        </Observer>
    );
}
