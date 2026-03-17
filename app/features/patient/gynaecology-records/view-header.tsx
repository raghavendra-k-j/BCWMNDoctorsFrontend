import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Calendar, Eye, Printer, ChevronLeft } from "lucide-react";
import dayjs from "dayjs";
import { facilityConfig } from "@/core/config/facility-config";
import {
    AdminPageHeaderBar,
    AdminTitleGroup,
    AdminActionsGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { Button } from "@/ui/components/button";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { VisitListStore } from "@/features/admin/patientmgmt/gynac/store";

interface PatientViewHeaderProps {
    store: VisitListStore;
}

export const PatientViewHeader = observer(({ store }: PatientViewHeaderProps) => {
    const { t } = useTranslation(gynecologyNamespace);

    const visitNumber = store.viewData?.visitHeaderEntity?.visitId;
    const visitDate = store.viewData?.visitHeaderEntity?.visitDate
        ? dayjs(store.viewData.visitHeaderEntity.visitDate).format(facilityConfig.dateFormat)
        : null;

    const doctorName = store.viewData?.visitHeaderEntity?.doctorName || store.viewData?.visitHeaderEntity?.seenBy || '-';
    const mode = store.viewData?.visitHeaderEntity?.consultationMode || '-';

    return (
        <AdminPageHeaderBar className="flex-wrap gap-y-1 pb-2 sm:pb-0">
            <AdminTitleGroup>
                {/* Mobile: compact back + visit number */}
                <div className="flex items-center gap-1.5 sm:hidden">
                    <button onClick={() => store.closeView()} className="text-secondary hover:text-default">
                        <ChevronLeft className="size-4" />
                    </button>
                    <span className="text-sm font-semibold text-default">
                        Visit ({visitNumber || '-'})
                    </span>
                </div>

                {/* Desktop: full breadcrumb + meta (unchanged) */}
                <div className="hidden sm:flex flex-wrap items-center gap-2">
                    <AdminPageCrumb
                        title={t("header.title")}
                        variant="inactive"
                        onClick={() => store.closeView()}
                        icon={Calendar}
                    />
                    <span className="text-slate-400">/</span>
                    <AdminPageCrumb
                        title={`Visit (${visitNumber || '-'})`}
                        variant="active"
                        icon={Eye}
                    />

                    <div className="flex flex-wrap items-center ml-4 gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                            <span className="font-medium text-gray-900">Seen by:</span>
                            <span>{doctorName}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="font-medium text-gray-900">Visit Date:</span>
                            <span>{visitDate || '-'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="font-medium text-gray-900">Mode:</span>
                            <span>{mode}</span>
                        </div>
                    </div>
                </div>
            </AdminTitleGroup>

            <AdminActionsGroup className="flex-1 justify-end">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        const visitId = store.viewData?.visitHeaderEntity?.visitId;
                        if (visitId) {
                            store.printSingleVisit(Number(visitId));
                        }
                    }}
                    className="flex items-center gap-2"
                >
                    <Printer className="w-4 h-4" />
                    <span>Print</span>
                </Button>
            </AdminActionsGroup>

            {/* Mobile: meta info grid — w-full wraps to new line */}
            {store.viewData?.visitHeaderEntity && (
                <div className="sm:hidden w-full grid grid-cols-3 gap-x-3 gap-y-2 pb-2 border-t border-slate-100 pt-2">
                    <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Seen by</p>
                        <p className="text-xs font-medium text-primary truncate">{doctorName}</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Date</p>
                        <p className="text-xs font-medium text-default">{visitDate || '-'}</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Mode</p>
                        <p className="text-xs font-medium text-default">{mode}</p>
                    </div>
                </div>
            )}
        </AdminPageHeaderBar>
    );
});
