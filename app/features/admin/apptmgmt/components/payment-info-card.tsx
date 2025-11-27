import { formatFullDateTime } from "@/core/utils/date-fmt";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { Button } from "@/ui/components/button";
import { Skeleton } from "@/ui/components/skeleton";
import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { CheckCircle, Clock, RotateCcw, RotateCw } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useApptDetailsStore } from "../details/context";
import { PaymentInfoItem } from "./payment-info-item";

export function PaymentsInformation({ className }: { className?: string }) {
    const store = useApptDetailsStore();
    useEffect(() => {
        if (store.paymentDetailsState.isInit) {
            store.loadPaymentDetails();
        }
    }, []);

    return (
        <DetailPanelCard className={cn("", className)}>
            <DetailPanelHeader>
                <DetailPanelTitle>Payments Information</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent>
                <Observer>
                    {() => {
                        if (store.paymentDetailsState.isLoaded) {
                            return (<PaymentInfoContent />);
                        }
                        else if (store.paymentDetailsState.isLoading) {
                            return (<PaymentInfoSkeleton />);
                        }
                        else if (store.paymentDetailsState.isError) {
                            return (<AdminPageError
                                appError={store.paymentDetailsState.error!}
                                onRetry={() => store.loadPaymentDetails()}
                            />);
                        }
                        return null;
                    }}
                </Observer>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function PaymentInfoContent() {
    const store = useApptDetailsStore();
    const paymentDetails = store.paymentDetails;
    const appointmentPayment = paymentDetails.status;
    return (<div className="divide-y divide-default">
        <div>
            {/* <PaymentInfoItem
                label="Consultation Fee"
                value={formatAmtWithSymbol(appointmentPayment.subtotal)}
            />
            <PaymentInfoItem
                label={`Taxes (${appointmentPayment.taxDetails.label} ${appointmentPayment.taxDetails.percentage}%)`}
                value={formatAmtWithSymbol(appointmentPayment.taxDetails.getTotalTax())}
            />
            <PaymentInfoItem
                label="Grand Total"
                value={formatAmtWithSymbol(appointmentPayment.totalAmount)}
                labelClassName="text-sm font-semibold"
                valueClassName="text-lg font-bold text-success-600"
            /> */}
        </div>
        <div className="p-4">
            <PaymentStatusView />
        </div>
    </div>);
}



function PaymentStatusView() {
    const store = useApptDetailsStore();
    return (<Observer>
        {() => {
            const paymentStatus = store.paymentDetails.status;
            const lastUpdated = store.paymentLastUpdated;

            const statusConfig: Record<string, {
                bgColor: string;
                badgeBgColor: string;
                borderColor: string;
                textColor: string;
                iconColor: string;
                icon: LucideIcon;
            }> = {
                [ApptPaymentStatus.SUCCESS.value]: {
                    bgColor: "bg-success-50",
                    badgeBgColor: "bg-success-600",
                    borderColor: "border-success-200",
                    textColor: "text-success-700",
                    iconColor: "text-white",
                    icon: CheckCircle
                },
                [ApptPaymentStatus.INITIATED.value]: {
                    bgColor: "bg-amber-50",
                    badgeBgColor: "bg-amber-600",
                    borderColor: "border-amber-200",
                    textColor: "text-amber-900",
                    iconColor: "text-white",
                    icon: Clock
                },
                [ApptPaymentStatus.CANCELLED.value]: {
                    bgColor: "bg-destructive-50",
                    badgeBgColor: "bg-destructive-600",
                    borderColor: "border-destructive-200",
                    textColor: "text-destructive-700",
                    iconColor: "text-white",
                    icon: RotateCcw
                }
            };

            const config = statusConfig[paymentStatus.value] || {
                bgColor: "bg-neutral-50",
                badgeBgColor: "bg-neutral-600",
                borderColor: "border-neutral-200",
                textColor: "text-neutral-900",
                iconColor: "text-white",
                icon: Clock
            };

            const IconComponent = config.icon;

            return (
                <div className={cn("p-4 rounded transition-all", config.bgColor)}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={cn("p-2 rounded-lg", config.badgeBgColor)}>
                                <IconComponent className={cn("size-6", config.iconColor)} />
                            </div>
                            <div>
                                <div className={cn("text-xs font-medium", config.textColor)}>Payment Status</div>
                                <div className={cn("text-base font-semibold", config.textColor)}>{paymentStatus.label}</div>
                            </div>
                        </div>
                        <Observer>
                            {() => (
                                <Button
                                    onClick={() => store.refreshPaymentDetails()}
                                    size="sm"
                                    variant="outline"
                                    loading={store.isRefreshingPaymentDetails}
                                    className="shrink-0"
                                >
                                    {!store.isRefreshingPaymentDetails && <RotateCw className={cn("size-4")} />}
                                    Refresh
                                </Button>
                            )}
                        </Observer>
                        <Observer>
                            {() => {
                                if (store.apptDetails.status.isTenative) {
                                    return (<Button onClick={() => store.confirmAppointment()}>Confirm Appointment</Button>);
                                }
                                return null;
                            }}
                        </Observer>
                    </div>
                    <div className={cn("mt-3 pt-3 border-t", config.borderColor)}>
                        <p className={cn("text-xs", config.textColor)}>
                            Last Updated: {lastUpdated ? formatFullDateTime(lastUpdated) : '-'}
                        </p>
                    </div>
                </div>
            );
        }}
    </Observer>);
}

function PaymentInfoSkeleton() {
    return (
        <div className="divide-y divide-default">
            <div>
                <div className="flex items-center justify-between py-2 px-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                </div>
                <div className="flex items-center justify-between py-2 px-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-12" />
                </div>
                <div className="flex items-center justify-between py-2 px-4">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-6 w-18" />
                </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4 mb-3">
                    <Skeleton className="size-8 rounded-full" />
                    <div>
                        <Skeleton className="h-4 w-24 mb-1" />
                        <Skeleton className="h-6 w-20" />
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <Skeleton className="h-4 w-20 mb-1" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="size-8 rounded" />
                </div>
            </div>
        </div>
    );
}