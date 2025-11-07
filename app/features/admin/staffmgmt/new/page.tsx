import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminDoctorListRoute, adminStaffsListRoute } from "@/features/shared/routes/admin-routes";
import { commonNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Stethoscope, UserPlus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from "react-router";
import { StaffUpsertStore } from "../upsert-staff/store";
import { StaffUpsertForm } from "../upsert-staff/view";
import { findRouteTypeFromPath, StaffListRouteType } from "../route-type";
import { AdminNewStaffContext, useAdminNewStaffStore } from "./context";
import { AdminNewStaffStore } from "./store";


export default function AdminNewUserPage() {
    const navigate = useNavigate();
    const storeRef = useRef<AdminNewStaffStore | null>(null);
    if (!storeRef.current) {
        const upsertFormStore = new StaffUpsertStore({
            staffDetails: null,
        });
        storeRef.current = new AdminNewStaffStore({
            navigate: navigate,
            upsertStaffStore: upsertFormStore,
        });
    }
    return (<AdminNewStaffContext.Provider value={storeRef.current}>
        <PageInner />
    </AdminNewStaffContext.Provider>);
}


function PageInner() {
    const store = useAdminNewStaffStore();
    const upsertFormStore = store.upsertStaffStore;
    const { t } = useTranslation([staffMgmtNamespace, commonNamespace]);
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);

    useEffect(() => {
        if (upsertFormStore.initDataLoadState.isInit) {
            upsertFormStore.loadInitData();
        }
    }, []);

    const { listTitle, listIcon, listRoute, newTitle } = routeType === StaffListRouteType.DOCTORS ? {
        listTitle: t('doctors_list_page_title'),
        listIcon: Stethoscope,
        listRoute: adminDoctorListRoute,
        newTitle: t('new_doctor_page_title'),
    } : {
        listTitle: t('staff_list_page_title'),
        listIcon: Users,
        listRoute: adminStaffsListRoute,
        newTitle: t('new_staff_page_title'),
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
                        loading={store.upsertStaffStore.saveState.isLoading}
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
                        return (<StaffUpsertForm
                            staffDetails={null}
                            store={store.upsertStaffStore}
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