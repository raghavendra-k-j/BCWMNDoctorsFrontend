import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { canManageAllFacilities } from "@/features/shared/permissions/common-permissions";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { BranchListContext, BranchListStore } from "./store";
import { BranchListView } from "./view";

//#region BranchListPage
// Code Review: COMPLETED
export default function BranchListPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();
    const { facilityId } = useParams<{ facilityId?: string }>();

    const store = useMemo(() => new BranchListStore({
        t,
        navigate,
        sessionStore,
        facilityIdFromUrl: facilityId,
    }), [t, navigate, sessionStore, facilityId]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    const actor = sessionStore.isAdminLoggedIn ? sessionStore.adminUser : null;
    if (actor && !canManageAllFacilities(actor.sessionRole)) {
        return (
            <AdminMain>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    return (
        <BranchListContext.Provider value={store}>
            <BranchListView />
        </BranchListContext.Provider>
    );
}
//#endregion
