import { facilityConfig } from "@/core/config/facility-config";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { canViewBranch } from "@/features/shared/permissions/common-permissions";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { BranchListContext, BranchListStore } from "./store";
import { BranchListView } from "./view";

//#region BranchListPage
export default function BranchListPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();
    const { facilityId: urlFacilityId } = useParams<{ facilityId?: string }>();
    const isFromFacilityContext = !!urlFacilityId;
    const facilityId = urlFacilityId ?? facilityConfig.facilityId;

    const store = useMemo(() => new BranchListStore({
        t,
        navigate,
        sessionStore,
        facilityId,
        isFromFacilityContext,
    }), [t, navigate, sessionStore, facilityId, isFromFacilityContext]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    const actor = sessionStore.isAdminLoggedIn ? sessionStore.adminUser : null;
    if (actor && !canViewBranch(store.actor.sessionRole)) {
        return (
            <AdminMain scrollable centered>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    return (
        <BranchListContext.Provider value={store}>
            <BranchListView />

            {/* Deactivate Modal */}
            <Observer>
                {() => {
                    if (store.deactivatingBranch) {
                        const branch = store.deactivatingBranch;
                        return (
                            <DeactivateDialog
                                title={t("branchListPage.deactivate.title", { ns: facilityMgmtNamespace })}
                                successMessage={t("branchListPage.deactivate.success", { ns: facilityMgmtNamespace })}
                                onConfirm={(reason) => store.deactivateBranch(branch.branchId, reason)}
                                onCancel={() => store.setDeactivatingBranch(null)}
                                onSuccess={() => {
                                    store.setDeactivatingBranch(null);
                                    store.resetAndLoadBranches();
                                }}
                            />
                        );
                    }
                    return null;
                }}
            </Observer>
        </BranchListContext.Provider>
    );
}
//#endregion
