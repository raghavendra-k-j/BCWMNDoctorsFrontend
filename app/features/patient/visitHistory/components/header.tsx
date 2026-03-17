import React from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Eye, Printer, ChevronLeft } from "lucide-react";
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
                <AdminPageHeaderBar className="flex-wrap gap-y-1 pb-2 sm:pb-0">
                    <AdminTitleGroup>
                        {/* Mobile: compact back + visit number */}
                        <div className="flex items-center gap-1.5 sm:hidden">
                            <button onClick={onBack} className="text-secondary hover:text-default">
                                <ChevronLeft className="size-4" />
                            </button>
                            <span className="text-sm font-semibold text-default">
                                {t("visit")} ({store.currentVisitId})
                            </span>
                        </div>

                        {/* Desktop: full breadcrumb + meta (unchanged) */}
                        <div className="hidden sm:flex flex-wrap items-center">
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
                                <div className="flex flex-row items-center text-sm text-muted-foreground ml-6 gap-6">
                                    <span className="flex items-center gap-2">
                                        <span className="text-sm">{t("seen.by")}</span>
                                        <span className="font-medium text-foreground text-sm">{store.selectedConsultation.doctorName || '-'}</span>
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <span className="text-sm">{t("visit.date")}:</span>
                                        <span className="font-medium text-foreground text-sm">{formatDate(new Date(store.selectedConsultation.visitDate))}</span>
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <span className="text-sm">Type:</span>
                                        <span className="font-medium text-foreground text-sm">{store.selectedConsultation.visitType || '-'}</span>
                                    </span>
                                    {store.selectedConsultation.lmp && (
                                        <span className="flex items-center gap-2">
                                            <span className="text-sm">LMP:</span>
                                            <span className="font-medium text-foreground text-sm">{formatDate(new Date(store.selectedConsultation.lmp))}</span>
                                        </span>
                                    )}
                                    {store.selectedConsultation.scanEdd && (
                                        <span className="flex items-center gap-2">
                                            <span className="text-sm">Scan EDD:</span>
                                            <span className="font-medium text-foreground text-sm">{formatDate(new Date(store.selectedConsultation.scanEdd))}</span>
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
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

                    {/* Mobile: meta info grid — w-full wraps to new line */}
                    {store.selectedConsultation && (
                        <div className="sm:hidden w-full grid grid-cols-3 gap-x-3 gap-y-2 pb-2 border-t border-slate-100 pt-2">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t("seen.by")}</p>
                                <p className="text-xs font-medium text-primary truncate">{store.selectedConsultation.doctorName || '-'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Date</p>
                                <p className="text-xs font-medium text-default">{formatDate(new Date(store.selectedConsultation.visitDate))}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Type</p>
                                <p className="text-xs font-medium text-default">{store.selectedConsultation.visitType || '-'}</p>
                            </div>
                            {store.selectedConsultation.lmp && (
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">LMP</p>
                                    <p className="text-xs font-medium text-default">{formatDate(new Date(store.selectedConsultation.lmp))}</p>
                                </div>
                            )}
                            {store.selectedConsultation.scanEdd && (
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Scan EDD</p>
                                    <p className="text-xs font-medium text-default">{formatDate(new Date(store.selectedConsultation.scanEdd))}</p>
                                </div>
                            )}
                        </div>
                    )}
                </AdminPageHeaderBar>
            )}
        </Observer>
    );
}
