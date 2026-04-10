import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { PageError } from "@/features/common/shared/components/page-error";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canCreateStaff } from "@/features/shared/permissions";
import { adminDoctorListRoute, adminStaffDetailsProfileRoute, adminStaffsListRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { baseNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Stethoscope, UserPlus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from "react-router";
import { findRouteTypeFromPath, StaffListRouteType } from "../route-type";
import { StaffUpsertStore } from "../upsert/store";
import { StaffUpsertForm } from "../upsert/view";


export default function AdminNewUserPage() {
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([staffMgmtNamespace, baseNamespace]);

    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);

    const upsertStore = useMemo(() => new StaffUpsertStore({
        staffDetails: null,
        onSave: (staffDetails) => {
            if (routeType === StaffListRouteType.DOCTORS || staffDetails.role.type.isDoctor) {
                navigate(adminDoctorListRoute);
            } else {
                navigate(adminStaffsListRoute);
            }
        },
        t,
        sessionStore,
        defaultRouteType: routeType,
    }), [navigate, sessionStore, t, routeType]);

    useEffect(() => {
        upsertStore.loadInitData();
    }, [upsertStore]);

    if (!canCreateStaff(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <PageForbidden />
            </AdminMain>
        );
    }

    const { listTitle, listIcon, listRoute, newTitle } = routeType === StaffListRouteType.DOCTORS ? {
        listTitle: t('listPage.title.doctor', { ns: staffMgmtNamespace }),
        listIcon: Stethoscope,
        listRoute: adminDoctorListRoute,
        newTitle: t('staffUpsert.title.doctor', { ns: staffMgmtNamespace }),
    } : {
        listTitle: t('listPage.title.staff', { ns: staffMgmtNamespace }),
        listIcon: Users,
        listRoute: adminStaffsListRoute,
        newTitle: t('staffUpsert.title.staff', { ns: staffMgmtNamespace }),
    };

    return (<AdminMain scrollable={false}>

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
                        {t('actions.save', { ns: baseNamespace })}
                    </Button>
                )}
            </Observer>

        </AdminPageHeaderBar>


        {/* Main Content */}
        <AdminMain scrollable={true} className="p-0">
            <Observer>
                {() => {
                    if (upsertStore.initDataLoadState.isLoaded) {
                        return (<StaffUpsertForm
                            store={upsertStore}
                        />);
                    }
                    else if (upsertStore.initDataLoadState.isError) {
                        return (<AdminMain scrollable={true} centered={true}>
                            <PageError
                                error={upsertStore.initDataLoadState.error}
                                onRetry={() => upsertStore.loadInitData()}
                            />
                        </AdminMain>);
                    }
                    else if (upsertStore.initDataLoadState.isLoading) {
                        return (<AdminMain scrollable={true} centered={true}>
                            <AdminPageLoader />
                        </AdminMain>);
                    }
                    return null;
                }}
            </Observer>
        </AdminMain>
    </AdminMain>);
}
