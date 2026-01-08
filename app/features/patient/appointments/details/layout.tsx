import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { AdminActionsGroup, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { adminAppointmentDetailsOverviewRoute } from "@/features/shared/routes/admin-routes";
import { PatientAppointmentsRoute, PatientUploadReportsRoute } from "@/features/shared/routes/patient-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Button } from "@/ui/components/button/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import { Skeleton } from "@/ui/components/skeleton/skeleton";
import { Calendar, ChevronDown } from "lucide-react";
import { reaction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { Outlet, useNavigate } from "react-router";
import { ApptDetailsContext, useApptDetailsStore } from "../details/context";
import { copyPatientApptLink } from "../utils/copy-patient-link";
import { ApptDetailsStore } from "./store";
import { useApptId } from "./utils";

export default function ApptDetailsLayout() {
    const apptId = useApptId();
    const storeRef = useRef<ApptDetailsStore | null>(null);
    if (!storeRef.current || storeRef.current.apptId !== apptId) {
        storeRef.current = new ApptDetailsStore({ apptId });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.apptDetailsState.isInit) store.loadAppointmentDetails();
    }, []);

    useEffect(() => {
        const disposer = reaction(
            () =>
                store.paymentDetailsState.isLoaded &&
                store.paymentDetails?.status.value === ApptPaymentStatus.INITIATED.value,
            (shouldAutoRefresh) => {
                shouldAutoRefresh
                    ? store.startAutoRefreshPaymentDetails()
                    : store.stopAutoRefreshPaymentDetails();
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
                        if (state.isLoaded) return <LoadedView />;
                        if (state.isLoading) return <LayoutSkeleton />;
                        if (state.isError)
                            return <AdminPageError appError={state.error} onRetry={() => store.loadAppointmentDetails()} />;
                        return null;
                    }}
                </Observer>
            </AdminFixedContainer>
        </ApptDetailsContext.Provider>
    );
}

/* ---------------- LOADED VIEW ---------------- */

function LoadedView() {
    return (
        <>
            <AppointmentDetailsHeader />
            <Outlet />
        </>
    );
}

/* ---------------- SKELETON ---------------- */

function LayoutSkeleton() {
    return (
        <>
            {/* Header Skeleton */}
            <div className="bg-surface border-b border-default flex flex-col">
                <div className="flex flex-col gap-3 md:flex-row md:justify-between md:items-center px-4 md:px-6 py-3">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-16" />
                    </div>
                    <div className="flex gap-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>

                <div className="px-4 md:px-6 pb-2 overflow-x-auto">
                    <div className="flex gap-4 min-w-max">
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-6 w-24" />
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-4 md:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="space-y-6 lg:col-span-7">

                        <div className="rounded-lg p-4 md:p-6">
                            <Skeleton className="h-6 w-40 mb-4" />
                            <div className="space-y-4 divide-y divide-default">
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                            </div>
                        </div>

                        <div className="rounded-lg p-4 md:p-6">
                            <Skeleton className="h-6 w-40 mb-4" />
                            <Skeleton className="h-16 w-full" />
                        </div>

                    </div>

                    <div className="lg:col-span-5 space-y-6">
                        <div className="rounded-lg p-4 md:p-6">
                            <Skeleton className="h-6 w-32 mb-4" />
                            <Skeleton className="h-20 w-full mb-4" />
                            <Skeleton className="h-20 w-full" />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

/* ---------------- TITLE VIEW ---------------- */

function AppointmentTitleView({ apptCode, status }: { apptCode: string; status: ApptStatus }) {
    return (
        <div className="flex items-center gap-2 flex-wrap">
            <span className="truncate max-w-[150px] sm:max-w-none">{apptCode}</span>
            <AppointmentStatusBadge status={status} />
        </div>
    );
}

/* ---------------- HEADER ---------------- */

export function AppointmentDetailsHeader() {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    const apptId = store.apptId!;
    const navigate = useNavigate();

    return (
        <div className="bg-surface border-b border-default flex flex-col">

            {/* Header Top */}
            <div className="
                flex flex-col gap-3
                md:flex-row md:justify-between md:items-center
                px-4 md:px-6 py-3
                min-h-[52px]
            ">
                <AdminTitleGroup className="flex-wrap gap-1">
                    <AdminPageCrumb
                        title="Appointments"
                        variant="inactive"
                        to={PatientAppointmentsRoute}
                        icon={Calendar}
                    />
                    <AdminPageCrumbSeparator />
                    <AdminPageCrumb
                        title={<AppointmentTitleView apptCode={apptDetails.apptCode} status={apptDetails.status} />}
                        variant="active"
                    />
                </AdminTitleGroup>

                {/* Actions */}
                <div className="flex md:justify-end">
                    <ActionPopover
                        trigger={
                            <Button variant="outline" size="sm" className="w-full md:w-auto">
                                More Actions
                                <ChevronDown className="size-4" />
                            </Button>
                        }
                    >
                        <ActionPopoverItem label="Reschedule appointment" onClick={() => store.setRescheduleDialogOpen(true)} />
                        <ActionPopoverItem variant="destructive" label="Cancel appointment" onClick={() => store.setCancelDialogOpen(true)} />
                        {apptDetails.status?.isConfirmed && (
                            <ActionPopoverItem
                                label="Upload report"
                                onClick={() => navigate(replaceRouteParams(PatientUploadReportsRoute, { id: apptId }))}
                            />
                        )}
                    </ActionPopover>
                </div>
            </div>

            {/* Tabs */}
            <AdminNavTabs className="px-4 md:px-6 overflow-x-auto">
                <AdminNavTabsList className="flex min-w-max gap-2 md:gap-4">
                    <AdminNavTabsTrigger
                        to={replaceRouteParams(adminAppointmentDetailsOverviewRoute, { appointmentId: apptId })}
                    >
                        Overview
                    </AdminNavTabsTrigger>
                </AdminNavTabsList>
            </AdminNavTabs>
        </div>
    );
}
