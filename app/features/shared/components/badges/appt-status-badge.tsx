import React from "react";
import { useTranslation } from "react-i18next";
import { ApptDerivedPaymentStatus, ApptDerivedStatus, apptDerivedUserStatuses, apptPaymentDerivedStatuses, ApptPaymentDerivedUserStatus, ApptDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { apptPaymentStatusUIConfigs, apptStatusUIConfigs } from "@/features/common/apptmgmt/components/status-ui-config";
import { apptBaseNamespace } from "@/i18n/namespaces";

interface AppointmentStatusBadgeProps {
    status: ApptStatus;
    className?: string;
    asChild?: boolean;
}

export function AppointmentStatusBadge({
    status,
    className,
    asChild,
    ...props
}: AppointmentStatusBadgeProps) {
    const getColors = (value: string) => {
        let configKey: ApptDerivedUserStatus | null = null;
        switch (value) {
            case ApptStatus.TENTATIVE.value:
                configKey = ApptDerivedUserStatus.PAYMENT_PENDING;
                break;
            case ApptStatus.CONFIRMED.value:
                configKey = ApptDerivedUserStatus.CONFIRMED;
                break;
            case ApptStatus.COMPLETED.value:
                configKey = ApptDerivedUserStatus.COMPLETED;
                break;
            case ApptStatus.CANCELLED.value:
                configKey = ApptDerivedUserStatus.CANCELLED;
                break;
        }

        if (configKey && apptStatusUIConfigs[configKey]) {
            const config = apptStatusUIConfigs[configKey];
            return cn(config.bgClassName, config.fgClassName, config.hoverBgClassName, config.hoverFgClassName);
        }

        return "bg-gray-50 text-gray-700 hover:bg-gray-50 hover:text-gray-700";
    };

    return (
        <Badge
            variant="outline"
            className={cn(getColors(status.value), className)}
            asChild={asChild}
            {...props}
        >
            {status.label}
        </Badge>
    );
}

interface ApptDerivedStatusBadgeProps {
    status: ApptDerivedStatus;
    className?: string;
    asChild?: boolean;
}

export function ApptDerivedStatusBadge({
    status,
    className,
    asChild,
    ...props
}: ApptDerivedStatusBadgeProps) {
    const getColors = (value: ApptDerivedStatus) => {
        let configKey: ApptDerivedUserStatus = ApptDerivedUserStatus.CANCELLED;
        switch (value) {
            case ApptDerivedStatus.PAYMENT_PENDING:
                configKey = ApptDerivedUserStatus.PAYMENT_PENDING;
                break;
            case ApptDerivedStatus.CONFIRMED:
                configKey = ApptDerivedUserStatus.CONFIRMED;
                break;
            case ApptDerivedStatus.COMPLETED:
                configKey = ApptDerivedUserStatus.COMPLETED;
                break;
            case ApptDerivedStatus.CANCELLED:
            case ApptDerivedStatus.RESERVATION_EXPIRED:
                configKey = ApptDerivedUserStatus.CANCELLED;
                break;
            case ApptDerivedStatus.EXPIRED:
                configKey = ApptDerivedUserStatus.EXPIRED;
                break;
        }

        const config = apptStatusUIConfigs[configKey];
        if (config) {
            return cn(config.bgClassName, config.fgClassName, config.hoverBgClassName, config.hoverFgClassName, config.borderClassName);
        }
        return "bg-gray-50 text-gray-700 hover:bg-gray-50 hover:text-gray-700";
    };

    return (
        <Badge
            variant="outline"
            className={cn("border-none", getColors(status), className)}
            asChild={asChild}
            {...props}
        >
            {apptDerivedUserStatuses[status]}
        </Badge>
    );
}

interface ApptPaymentDerivedStatusBadgeProps {
    status: ApptDerivedPaymentStatus;
    className?: string;
    asChild?: boolean;
}

export function ApptPaymentDerivedStatusBadge({
    status,
    className,
    asChild,
    ...props
}: ApptPaymentDerivedStatusBadgeProps) {
    const getColors = (value: ApptDerivedPaymentStatus) => {
        let configKey: ApptPaymentDerivedUserStatus = ApptPaymentDerivedUserStatus.PENDING;
        switch (value) {
            case ApptDerivedPaymentStatus.NO_CHARGE:
                configKey = ApptPaymentDerivedUserStatus.NO_CHARGE;
                break;
            case ApptDerivedPaymentStatus.PENDING:
                configKey = ApptPaymentDerivedUserStatus.PENDING;
                break;
            case ApptDerivedPaymentStatus.PAID:
                configKey = ApptPaymentDerivedUserStatus.PAID;
                break;
            case ApptDerivedPaymentStatus.CANCELLED:
            case ApptDerivedPaymentStatus.RESERVATION_EXPIRED:
                configKey = ApptPaymentDerivedUserStatus.CANCELLED;
                break;
            case ApptDerivedPaymentStatus.REFUNDED:
                configKey = ApptPaymentDerivedUserStatus.REFUNDED;
                break;
        }

        const config = apptPaymentStatusUIConfigs[configKey];
        if (config) {
            return cn(config.badgeBgClassName, config.badgeFgClassName, config.hoverBgClassName, config.hoverFgClassName, config.borderClassName);
        }
        return "bg-gray-50 text-gray-700 hover:bg-gray-50 hover:text-gray-700";
    };

    return (
        <Badge
            variant="outline"
            className={cn("border-none", getColors(status), className)}
            asChild={asChild}
            {...props}
        >
            {apptPaymentDerivedStatuses[status]}
        </Badge>
    );
}

interface LiveAnimatedStatusBadgeProps {
    status: ApptDerivedStatus;
    isLive: boolean;
    className?: string;
}

/**
 * Status badge that shows "In Progress" with pulse animation when isLive is true,
 * otherwise shows the normal status badge.
 */
export function LiveAnimatedStatusBadge({ status, isLive, className }: LiveAnimatedStatusBadgeProps) {
    const { t } = useTranslation(apptBaseNamespace);

    if (isLive) {
        return (
            <Badge
                variant="outline"
                className={cn(
                    "border-none bg-emerald-50 text-emerald-700 inline-flex items-center gap-1.5",
                    className
                )}
            >
                <span className="relative flex size-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full size-2 bg-emerald-500"></span>
                </span>
                {t("labels.inProgress")}
            </Badge>
        );
    }

    return <ApptDerivedStatusBadge status={status} className={className} />;
}