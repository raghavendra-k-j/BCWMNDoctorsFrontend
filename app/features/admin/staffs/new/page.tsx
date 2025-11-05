import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Button } from "@/ui/components/button";
import { UserPlus, Users, Stethoscope } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from 'react-i18next';
import { useLocation } from "react-router";
import { UpsertUserForm } from "../../upsert-user/form";
import { UpsertUserStore } from "../../upsert-user/store";
import { AdminNewUserContext, useAdminNewUserStore } from "./context";
import { AdminNewUserStore } from "./store";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { adminStaffsListRoute, adminDoctorListRoute } from "@/features/shared/routes/admin-routes";
import { commonNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { findRouteTypeFromPath, StaffListRouteType } from "../route-type";


export default function AdminNewUserPage() {
    const navigate = useNavigate();
    const storeRef = useRef<AdminNewUserStore | null>(null);
    if (!storeRef.current) {
        const upsertFormStore = new UpsertUserStore({
            userDetails: null,
        });
        storeRef.current = new AdminNewUserStore({
            navigate: navigate,
            upsertFormStore: upsertFormStore,
        });
    }
    return (<AdminNewUserContext.Provider value={storeRef.current}>
        <PageInner />
    </AdminNewUserContext.Provider>);
}


function PageInner() {
    const store = useAdminNewUserStore();
    const upsertFormStore = store.upsertFormStore;
    const { t } = useTranslation(staffMgmtNamespace);
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);

    useEffect(() => {
        upsertFormStore.loadInitData();
    }, [upsertFormStore]);

    const { listTitle, listIcon, listRoute, newTitle } = routeType === StaffListRouteType.DOCTORS ? {
        listTitle: t('doctors_list_page_title'),
        listIcon: Stethoscope,
        listRoute: adminDoctorListRoute,
        newTitle: t('doctor_new_page_title'),
    } : {
        listTitle: t('staff_list_page_title'),
        listIcon: Users,
        listRoute: adminStaffsListRoute,
        newTitle: t('staff_new_page_title'),
    };

    return (<AdminFixedMain>

        {/* Header */}
        <AdminPageHeaderBar>

            {/* Title and BreadCrumbs */}
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={listTitle}
                    variant="inactive"
                    to={listRoute}
                    icon={listIcon}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={newTitle}
                    variant="active"
                    icon={UserPlus}
                />
            </AdminTitleGroup>

            {/* Action Buttons */}
            <Observer>
                {() => (
                    <Button
                        loading={store.upsertFormStore.saveState.isLoading}
                        type="button"
                        onClick={() => store.save()}
                    >
                        {t('save', { ns: commonNamespace })}
                    </Button>
                )}
            </Observer>

        </AdminPageHeaderBar>

        {/* Main Content */}
        <AdminScrollableContainer>
            <Observer>
                {() => {
                    if (upsertFormStore.initDataLoadState.isLoaded) {
                        return (<UpsertUserForm
                            userDetails={null}
                            store={store.upsertFormStore}
                        />);
                    }
                    else if (upsertFormStore.initDataLoadState.isError) {
                        return (<AdminPageError
                            appError={upsertFormStore.initDataLoadState.error}
                            onRetry={() => upsertFormStore.loadInitData()}
                        />);
                    }
                    else if (upsertFormStore.initDataLoadState.isLoading) {
                        return (<AdminPageLoader />);
                    }
                    return null;
                }}
            </Observer>
        </AdminScrollableContainer>

    </AdminFixedMain>);
}