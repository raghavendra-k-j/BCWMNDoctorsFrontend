'use client';

import { useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Building2 } from "lucide-react";
import { BranchViewContext, BranchViewStore } from "./store";
import { BranchReadView } from "./read-view";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { canViewFacilitySettings } from "@/features/shared/permission/facilitymgmt";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { branchList } from "@/features/shared/routes/admin-routes";

export default function BranchViewPage() {
    const { facilityId, branchId } = useParams<{ facilityId: string; branchId: string }>();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const navigate = useNavigate();
    const storeRef = useRef<BranchViewStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new BranchViewStore();
    }
    const store = storeRef.current;

    useEffect(() => {
        if (facilityId && branchId) {
            store.init(facilityId, branchId, navigate);
        }
    }, [facilityId, branchId, store, navigate]);

    if (!canViewFacilitySettings(sessionStore.adminUser)) {
        return <AdminPageForbidden />;
    }

    return (
        <BranchViewContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.branchDetailsState.isLoading) {
                        return <AdminPageLoader />;
                    }
                    if (store.branchDetailsState.isError) {
                        return <AdminPageError
                            appError={store.branchDetailsState.error!}
                            onRetry={() => store.loadBranchDetails()}
                        />;
                    }
                    if (store.branchDetailsState.isLoaded) {
                        return (
                            <AdminFixedMain>
                                {/* Header */}
                                <AdminPageHeaderBar>
                                    <AdminTitleGroup>
                                        <AdminPageCrumb
                                            title={t('facilitySettings.branchTitle', { ns: facilityMgmtNamespace })}
                                            variant="inactive"
                                            to={branchList(facilityId!)}
                                            icon={Building2}
                                        />
                                        <AdminPageCrumbSeparator />
                                        <AdminPageCrumb
                                            title="Branch Details View"
                                        />
                                    </AdminTitleGroup>
                                </AdminPageHeaderBar>

                                {/* Main Content */}
                                <BranchReadView />
                            </AdminFixedMain>
                        );
                    }
                    return null;
                }}
            </Observer>
        </BranchViewContext.Provider>
    );
}