import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Calendar, Eye, Printer } from "lucide-react";
import dayjs from "dayjs";
import { facilityConfig } from "@/core/config/facility-config";
import {
    AdminPageHeaderBar,
    AdminTitleGroup,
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

    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <div className="flex flex-wrap items-center gap-2">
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

                    <div className="flex flex-wrap items-center ml-0 sm:ml-4 gap-2 sm:gap-4 text-sm text-gray-600 mt-2 sm:mt-0">
                        <div className="flex items-center gap-1">
                            <span className="font-medium text-gray-900">Seen by:</span>
                            <span>{store.viewData?.visitHeaderEntity?.doctorName || store.viewData?.visitHeaderEntity?.seenBy || '-'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="font-medium text-gray-900">Visit Date:</span>
                            <span>{visitDate || '-'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="font-medium text-gray-900">Mode:</span>
                            <span>{store.viewData?.visitHeaderEntity?.consultationMode || '-'}</span>
                        </div>
                    </div>
                </div>
            </AdminTitleGroup>

            <div className="flex items-center gap-2">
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
            </div>
        </AdminPageHeaderBar>
    );
});
