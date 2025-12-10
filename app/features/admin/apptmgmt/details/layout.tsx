import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { AdminActionsGroup, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { adminAppointmentDetailsNotificationsRoute, adminAppointmentDetailsOverviewRoute, adminAppointmentDetailsPaymentsRoute, adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Button } from "@/ui/components/button/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import { Skeleton } from "@/ui/components/skeleton/skeleton";
import { Calendar, ChevronDown, Copy } from "lucide-react";
import { reaction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { Outlet, useNavigate } from "react-router";
import { ApptDetailsContext, useApptDetailsStore } from "../details/context";
import { copyPatientApptLink } from "../utils/copy-patient-link";
import { ApptDetailsStore } from "./store";
import { useApptId } from "./utils";
import { RescheduleAppointmentModel } from "../reschedule/view";
import { CancelDialog } from "../cancel/cancel-dialog";


/* 
Appointment Details Layout component
*/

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
            () => store.paymentDetailsState.isLoaded && store.paymentDetails?.status.value === ApptPaymentStatus.INITIATED.value,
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


function LoadedView() {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    return (
        <>
            <AppointmentDetailsHeader />
            <Observer>
                {() => store.isCancelDialogOpen ? (
                    <CancelDialog
                        isOpen={() => store.isCancelDialogOpen}
                        appointmentId={apptDetails.apptId}
                        onAppointmentCancelled={() => { store.onAppointmentCancelled(); }}
                        onClose={() => store.setCancelDialogOpen(false)}
                    />
                ) : null}
            </Observer>
            <Observer>
                {() => store.resheduleDialogOpen ? (
                    <RescheduleAppointmentModel
                        isOpen={() => store.resheduleDialogOpen}
                        appointmentId={parseInt(apptDetails.apptId, 10)}
                        onAppointmentRescheduled={() => { store.onAppointmentRescheduled(); }}
                        onClose={() => store.setRescheduleDialogOpen(false)}
                    />
                ) : null}
            </Observer>
            <Outlet />
        </>
    );
}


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



function AppointmentTitleView({ apptCode, status }: { apptCode: string; status: ApptStatus }) {
    return (
        <div className="flex items-center gap-2">
            <span>{apptCode}</span>
            <AppointmentStatusBadge status={status} />
        </div>
    );
}

export function AppointmentDetailsHeader() {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    const apptId = store.apptId!;

    const handleCopyLink = () => {
        copyPatientApptLink(store);
    };

    return (
        <div className="bg-surface border-b border-default flex flex-col">
            <div className="flex justify-between items-center px-6 py-2 min-h-[52px]">

                {/* Page Title */}
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title="Appointments"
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
                    <Button variant="outline" onClick={handleCopyLink}>
                        <Copy className="size-4" />
                        Copy Patient's Link
                    </Button>
                    <ActionPopover trigger={
                        <Button variant="outline">
                            More Actions
                            <ChevronDown className="size-4" />
                        </Button>}>
                        <ActionPopoverItem label="Confirm appointment" onClick={() => store.confirmAppointment()} />
                        <ActionPopoverItem label="Reschedule appointment" onClick={() => store.setRescheduleDialogOpen(true)} />
                        <ActionPopoverItem variant={"destructive"} label="Cancel appointment" onClick={() => store.setCancelDialogOpen(true)} />
                    </ActionPopover>
                </AdminActionsGroup>

            </div>

            {/* Nav Tabs */}
            <AdminNavTabs className="px-6">
                <AdminNavTabsList>
                    <AdminNavTabsTrigger
                        to={replaceRouteParams(adminAppointmentDetailsOverviewRoute, { appointmentId: apptId })}>
                        Overview
                    </AdminNavTabsTrigger>
                </AdminNavTabsList>
            </AdminNavTabs>

        </div>
    );
}