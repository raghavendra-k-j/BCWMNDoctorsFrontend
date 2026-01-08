import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { joinMeetingURL } from "@/features/meeting/utils";
import { AdminActionsGroup, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appt-status-badge";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { adminAppointmentDetailsOverviewRoute, adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import { Skeleton } from "@/ui/components/skeleton/skeleton";
import { copyToClipboard } from "@/ui/utils/copy-to-clipboard";
import { Calendar, Copy, Link, MoreVertical } from "lucide-react";
import { reaction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useNavigate } from "react-router";
import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { ApptDetailsContext, useApptDetailsStore } from "../details/context";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
import { ApptDetailsStore } from "./store";
import { useApptId } from "./utils";


import { copyMeetingLink } from "../utils/copy-meeting-link";
import { getPaymentUrl } from "@/features/appt/pg/utils";


//#region Main Layout
export default function ApptDetailsLayout() {
    const apptId = useApptId();
    const navigate = useNavigate();
    const storeRef = useRef<ApptDetailsStore | null>(null);
    if (!storeRef.current || storeRef.current.apptId !== apptId) {
        storeRef.current = new ApptDetailsStore({
            apptId: apptId,
            navigate: navigate
        });
    }
    const store = storeRef.current;

    // Load appointment details
    useEffect(() => {
        if (store.apptDetailsState.isInit) {
            store.loadAppointmentDetails();
        }
    }, []);

    // Auto-refresh payment details if status is INITIATED
    useEffect(() => {
        const disposer = reaction(
            () => store.paymentDetailsState.isLoaded && store.paymentDetails?.status.value === ApptPaymentStatus.PENDING.value,
            (shouldAutoRefresh) => {
                if (shouldAutoRefresh) {
                    store.startAutoRefreshPaymentDetails();
                } else {
                    store.stopAutoRefreshPaymentDetails();
                }
            }
        );
        return () => {
            disposer();
            store.stopAutoRefreshPaymentDetails();
        };
    }, []);


    return (
        <ApptDetailsContext.Provider value={storeRef.current}>
            <AdminFixedContainer>
                <Observer>
                    {() => {
                        const state = store.apptDetailsState;
                        if (state.isLoaded) {
                            return <LoadedView />;
                        }
                        else if (state.isLoading) {
                            return (<LayoutSkeleton />);
                        }
                        else if (state.isError) {
                            return (<AdminPageError
                                appError={state.error}
                                onRetry={() => store.loadAppointmentDetails()}
                            />);
                        }
                        return null;
                    }}
                </Observer>
            </AdminFixedContainer>
        </ApptDetailsContext.Provider>
    );
}
//#endregion


//#region Loaded View
function LoadedView() {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    return (
        <>
            <AppointmentDetailsHeader />
            <Observer>
                {() => store.isCancelDialogOpen ? (
                    <CancelAppointmentDialog
                        appointmentId={apptDetails.apptId}
                        onAppointmentCancelled={() => { store.onAppointmentCancelled(); }}
                        onClose={() => store.setCancelDialogOpen(false)}
                    />
                ) : null}
            </Observer>
            <Observer>
                {() => store.resheduleDialogOpen ? (
                    <RescheduleAppointmentModel
                        apptId={apptDetails.apptId}
                        onApptRescheduled={() => { store.onAppointmentRescheduled(); }}
                        onClose={() => store.setRescheduleDialogOpen(false)}
                    />
                ) : null}
            </Observer>
            <Outlet />
        </>
    );
}
//#endregion


//#region Layout Skeleton
function LayoutSkeleton() {
    return (
        <>

            {/* Header Skeleton */}
            <div className="bg-surface border-b border-default flex flex-col">
                <div className="flex justify-between items-center px-6 py-2 min-h-[52px]">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-16" />
                    </div>
                    <div className="flex gap-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>
                <div className="px-6 pb-2">
                    <div className="flex gap-4">
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-6 w-24" />
                    </div>
                </div>
            </div>

            {/* Content Skeleton */}
            <div className="p-6">
                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-7 space-y-6">

                        {/* Appointment Details Card Skeleton */}
                        <div className="rounded-lg p-6">
                            <Skeleton className="h-6 w-40 mb-4" />
                            <div className="space-y-4 divide-y divide-default">
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                            </div>
                        </div>

                        {/* Consultation Details Card Skeleton */}
                        <div className="rounded-lg p-6">
                            <Skeleton className="h-6 w-40 mb-4" />
                            <div className="space-y-4">
                                <Skeleton className="h-16 w-full" />
                            </div>
                        </div>

                    </div>
                    <div className="col-span-12 lg:col-span-5">

                        {/* Payments Card Skeleton */}
                        <div className="rounded-lg p-6">
                            <Skeleton className="h-6 w-32 mb-4" />
                            <div className="space-y-4">
                                <Skeleton className="h-20 w-full" />
                                <Skeleton className="h-20 w-full" />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
}
//#endregion


//#region Appointment Title View
function AppointmentTitleView({ apptCode, status }: { apptCode: string; status: ApptStatus }) {
    return (
        <div className="flex items-center gap-2">
            <span>{apptCode}</span>
            <AppointmentStatusBadge status={status} />
        </div>
    );
}
//#endregion


//#region Appointment Details Header
export function AppointmentDetailsHeader() {
    const { t } = useTranslation(apptMgmtNamespace);
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    const apptId = store.apptId!;
    const meetingDetails = apptDetails.meetingDetails;
    const paymentInfo = apptDetails.paymentInfo;

    return (
        <div className="bg-surface border-b border-default flex flex-col">
            <div className="flex justify-between items-center px-6 py-2 min-h-[52px]">

                {/* ... Title Group ... */}
                <AdminTitleGroup>
                    {/* ... crumbs ... */}
                    <AdminPageCrumb
                        title={t('details.breadcrumb')}
                        variant="inactive"
                        to={adminAppointmentsListRoute}
                        icon={Calendar}
                    />
                    <AdminPageCrumbSeparator />
                    <AdminPageCrumb
                        title={<AppointmentTitleView
                            apptCode={apptDetails.apptCode}
                            status={apptDetails.status}
                        />}
                        variant="active"
                    />
                </AdminTitleGroup>


                {/* Action Items */}
                <AdminActionsGroup>

                    {/* Copy Links Dropdown - Hide if cancelled */}
                    {!apptDetails.status.isCancelled && (
                        <ActionPopover trigger={
                            <Button variant="outline" size="icon">
                                <Link className="size-4" />
                            </Button>}>

                            {/* Meeting Links - only show if meeting details are present */}
                            {meetingDetails && (
                                <>
                                    <ActionPopoverItem
                                        icon={Copy}
                                        label={t('actions.copyPatientLink')}
                                        onClick={() => copyMeetingLink(
                                            meetingDetails.patientLink,
                                            t('messages.patientLinkCopied')
                                        )}
                                    />
                                    <ActionPopoverItem
                                        icon={Copy}
                                        label={t('actions.copyDoctorLink')}
                                        onClick={() => copyMeetingLink(
                                            meetingDetails.doctorLink,
                                            t('messages.doctorLinkCopied')
                                        )}
                                    />
                                    <ActionPopoverItem
                                        icon={Copy}
                                        label={t('actions.copyCoHostLink')}
                                        onClick={() => copyMeetingLink(
                                            meetingDetails.coHostLink,
                                            t('messages.coHostLinkCopied')
                                        )}
                                    />
                                    <ActionPopoverItem
                                        icon={Copy}
                                        label={t('actions.copyCoParticipantLink')}
                                        onClick={() => copyMeetingLink(
                                            meetingDetails.coParticipantLink,
                                            t('messages.coParticipantLinkCopied')
                                        )}
                                    />
                                </>
                            )}

                            {/* Payment Link - only show if not free appointment */}
                            {!apptDetails.isFreeAppointment && (
                                <ActionPopoverItem
                                    icon={Copy}
                                    label={t('actions.copyPaymentLink')}
                                    onClick={() => copyToClipboard(
                                        getPaymentUrl(apptDetails.apptId),
                                        { message: t('messages.paymentLinkCopied') }
                                    )}
                                />
                            )}
                        </ActionPopover>
                    )}

                    {/* More Actions Dropdown (3-dot menu) */}
                    <ActionPopover trigger={
                        <Button variant="outline" size="icon">
                            <MoreVertical className="size-4" />
                        </Button>}>
                        <ActionPopoverItem label={t('actions.rescheduleAppt')} onClick={() => store.setRescheduleDialogOpen(true)} />
                        <ActionPopoverItem variant={"destructive"} label={t('actions.cancelAppt')} onClick={() => store.setCancelDialogOpen(true)} />
                    </ActionPopover>
                </AdminActionsGroup>

            </div>

            {/* Nav Tabs */}
            <AdminNavTabs className="px-6">
                <AdminNavTabsList>
                    <AdminNavTabsTrigger
                        to={buildRouteUrl(adminAppointmentDetailsOverviewRoute, { pathParams: { apptId: apptId } })}>
                        {t('details.tabs.overview')}
                    </AdminNavTabsTrigger>
                </AdminNavTabsList>
            </AdminNavTabs>

        </div>
    );
}
//#endregion


