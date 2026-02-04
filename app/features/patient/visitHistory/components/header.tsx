import React from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Eye } from "lucide-react";
import {
    AdminPageHeaderBar,
    AdminTitleGroup,
    AdminActionsGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { FilterPopover } from "./filter-popover";
import { PatientConsultationStore } from "../store";
import { formatDate } from "@/core/utils/date-fmt";

export function VisitHistoryListHeader({
    store,
    t
}: {
    store: PatientConsultationStore;
    t: any;
}) {
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t("pageTitle")}
                    variant="active"
                    icon={FileText}
                />
            </AdminTitleGroup>

            <AdminActionsGroup className="flex-1 justify-end flex-col sm:flex-row gap-2 sm:gap-4">
                <SearchInput
                    className="w-full sm:max-w-sm"
                    placeholder={t("searchPlaceholder")}
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                />
                <FilterPopover store={store} t={t} />
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}

export function VisitHistoryDetailHeader({
    store,
    t,
    onBack
}: {
    store: PatientConsultationStore;
    t: any;
    onBack: () => void;
}) {
    return (
        <Observer>
            {() => (
                <AdminPageHeaderBar>
                    <AdminTitleGroup className="flex-wrap">
                        <div className="flex items-center">
                            <AdminPageCrumb
                                title={t("pageTitle")}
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
                                    <span className="text-xs sm:text-sm">{t("seenBy")}</span>
                                    <span className="font-medium text-foreground text-xs sm:text-sm">{store.selectedConsultation.doctorName || '-'}</span>
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="text-xs sm:text-sm">{t("visitDate")}:</span>
                                    <span className="font-medium text-foreground text-xs sm:text-sm">{formatDate(new Date(store.selectedConsultation.visitDate))}</span>
                                </span>
                            </div>
                        )}
                    </AdminTitleGroup>
                </AdminPageHeaderBar>
            )}
        </Observer>
    );
}
