import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { useApptId } from "@/features/common/apptmgmt/utils/use-appt-id";
import { useInAppMeetingStore } from "@/features/meeting/in-app";
import { useSessionStore } from "@/features/session/context";
import { AdminBackButton } from "@/features/shared/components/admin-containers/admin-app-bar";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminHeaderContainer, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { canViewAppt } from "@/features/shared/permissions/appt-permissions";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { apptBaseNamespace, apptMgmtNamespace, baseNamespace, meetingNamespace } from "@/i18n/namespaces";
import { CalendarCheck } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApptDetailsContext, ApptDetailsStore, useApptDetailsStore } from "../store";
import { AppointmentDetailsView } from "../views/appointment-details-view";

//#region Main Page Component
// This is the staff/admin page component linked to the router
export function StaffAppointmentDetailsPage() {
    const apptId = useApptId();
    const navigate = useNavigate();
    const sessionStore = useSessionStore();

    if (!canViewAppt(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <PageForbidden />
            </AdminMain>
        );
    }

    const inAppMeetingStore = useInAppMeetingStore();
    const { t } = useTranslation([apptMgmtNamespace, apptBaseNamespace, baseNamespace, meetingNamespace]);

    const store = useMemo(() => new ApptDetailsStore({
        apptId: apptId,
        navigate: navigate,
        sessionStore: sessionStore,
        inAppMeetingStore: inAppMeetingStore,
        t: t
    }), [apptId, navigate, sessionStore, inAppMeetingStore, t]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <ApptDetailsContext.Provider value={store}>
            <AdminMain>
                <ApptDetailsPageHeader />
                <AppointmentDetailsView />
            </AdminMain>
        </ApptDetailsContext.Provider>
    );
}
//#endregion

//#region Appointment Details Header
function ApptDetailsPageHeader() {
    const store = useApptDetailsStore();
    const { t } = store;
    return (
        <AdminHeaderContainer>
            <AdminTitleGroup>
                <AdminBackButton
                    to={adminAppointmentsListRoute}
                />
                <AdminPageCrumb
                    title={t('pageBreadCrumbs.rootPage')}
                    variant="inactive"
                    to={adminAppointmentsListRoute}
                    icon={CalendarCheck}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={formatHashedId(store.apptId)}
                    variant="active"
                />
            </AdminTitleGroup>
        </AdminHeaderContainer>
    );
}
//#endregion
