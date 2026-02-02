import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { canManageAllFacilities } from "@/features/shared/permissions/common-permissions";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { FacilityListContext, FacilityListStore } from "./store";
import { FacilityListView } from "./view";

//#region FacilityListPage
// Code Review: COMPLETED
export default function FacilityListPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();

    const store = useMemo(() => new FacilityListStore({
        t,
        navigate,
        sessionStore,
    }), [t, navigate, sessionStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    const actor = sessionStore.isAdminLoggedIn ? sessionStore.adminUser : null;
    if (actor && !canManageAllFacilities(actor.sessionRole)) {
        return (
            <AdminMain scrollable centered>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    return (
        <FacilityListContext.Provider value={store}>
            <FacilityListView />
        </FacilityListContext.Provider>
    );
}
//#endregion
