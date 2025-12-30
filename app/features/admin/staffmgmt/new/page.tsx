import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminDoctorListRoute, adminStaffDetailsRoute, adminStaffsListRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { baseNamespace, staffMgmtNewNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Stethoscope, UserPlus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from "react-router";
import { findRouteTypeFromPath, StaffListRouteType } from "../route-type";
import { StaffUpsertStore } from "../upsert/store";
import { StaffUpsertForm } from "../upsert/view";


export default function AdminNewUserPage() {
    const navigate = useNavigate();
    const storeRef = useRef<StaffUpsertStore | null>(null);
    const { t } = useTranslation([staffMgmtNewNamespace, baseNamespace]);
    if (!storeRef.current) {
        storeRef.current = new StaffUpsertStore({
            staffDetails: null,
            onSave: (staffDetails) => {
                navigate(listRoute);
                // navigate(replaceRouteParams(adminStaffDetailsRoute, { staffId: staffDetails.staffId }));
                // navigate(replaceRouteParams(adminStaffDetailsRoute, { staffId: staffDetails.staffId }));
            },
            t,
        });
    }
    const upsertStore = storeRef.current;
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);

    useEffect(() => {
        if (upsertStore.initDataLoadState.isInit) {
            upsertStore.loadInitData();
        }
    }, []);

    const { listTitle, listIcon, listRoute, newTitle } = routeType === StaffListRouteType.DOCTORS ? {
        listTitle: t('list.title.doctor'),
        listIcon: Stethoscope,
        listRoute: adminDoctorListRoute,
        newTitle: t('upsert.title.doctor'),
    } : {
        listTitle: t('list.title.staff'),
        listIcon: Users,
        listRoute: adminStaffsListRoute,
        newTitle: t('upsert.title.staff'),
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
                        loading={upsertStore.saveState.isLoading}
                        type="button"
                        onClick={() => upsertStore.saveStaffDetails()}
                    >
                        {t('actions.save', {ns: baseNamespace})}
                    </Button>
                )}
            </Observer>

        </AdminPageHeaderBar>


        {/* Main Content */}
        <AdminScrollableContainer>
            <Observer>
                {() => {
                    if (upsertStore.initDataLoadState.isLoaded) {
                        return (<StaffUpsertForm
                            store={upsertStore}
                        />);
                    }
                    else if (upsertStore.initDataLoadState.isError) {
                        return (<AdminPageError
                            appError={upsertStore.initDataLoadState.error}
                            onRetry={() => upsertStore.loadInitData()}
                        />);
                    }
                    else if (upsertStore.initDataLoadState.isLoading) {
                        return (<AdminPageLoader />);
                    }
                    return null;
                }}
            </Observer>
        </AdminScrollableContainer>

    </AdminFixedMain>);
}