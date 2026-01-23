import { ApptComputedPaymentStatus, PaymentStatusCategory } from "@/domain/appt/models/appt-common-types";
import { apptBaseNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import { AlertTriangle, BadgeCheck, Clock, IndianRupee, XCircle } from "lucide-react";

//#region Payment Status Message
/**
 * Displays contextual message based on payment status and actor.
 * Uses icons and colors to indicate status category.
 * Code Review: COMPLETED
 */
export function PaymentStatusMessage({ 
    computedPaymentStatus, 
    category,
    isPatient,
    t 
}: { 
    computedPaymentStatus: ApptComputedPaymentStatus;
    category: PaymentStatusCategory;
    isPatient: boolean;
    t: TFunction;
}) {
    const statusConfig = getStatusConfig(category, computedPaymentStatus);
    const actorKey = isPatient ? "patient" : "staff";
    const translationKey = `computedPaymentStatus.${computedPaymentStatus}`;
    
    const title = t(`${translationKey}.title`, { ns: apptBaseNamespace });
    const message = t(`${translationKey}.${actorKey}`, { ns: apptBaseNamespace });

    return (
        <div className={`p-4 flex items-start gap-3 ${statusConfig.bgClass}`}>
            <div className={`flex items-center justify-center size-10 rounded-full shrink-0 ${statusConfig.iconBgClass}`}>
                <statusConfig.icon className={`size-5 ${statusConfig.iconColorClass}`} />
            </div>
            <div className="flex flex-col gap-0.5">
                <span className={`text-base font-semibold ${statusConfig.titleColorClass}`}>
                    {title}
                </span>
                <span className="text-sm text-secondary">
                    {message}
                </span>
            </div>
        </div>
    );
}

/**
 * Returns styling configuration based on payment status category.
 * Code Review: COMPLETED
 */
function getStatusConfig(category: PaymentStatusCategory, status: ApptComputedPaymentStatus) {
    // Special handling for edge case
    if (status === ApptComputedPaymentStatus.RECEIVED_POST_CANCELLATION) {
        return {
            icon: AlertTriangle,
            bgClass: "bg-amber-50",
            iconBgClass: "bg-(--color-amber-soft)",
            iconColorClass: "text-(--color-amber-on-soft)",
            titleColorClass: "text-amber-700"
        };
    }

    switch (category) {
        case PaymentStatusCategory.FREE:
            return {
                icon: BadgeCheck,
                bgClass: "",
                iconBgClass: "bg-(--color-emerald-soft)",
                iconColorClass: "text-(--color-emerald-on-soft)",
                titleColorClass: "text-success-700"
            };
        case PaymentStatusCategory.UNPAID:
            // Distinguish between pending (action needed) and terminal states
            if (status === ApptComputedPaymentStatus.UNPAID_PENDING) {
                return {
                    icon: Clock,
                    bgClass: "",
                    iconBgClass: "bg-(--color-amber-soft)",
                    iconColorClass: "text-(--color-amber-on-soft)",
                    titleColorClass: "text-amber-700"
                };
            }
            return {
                icon: XCircle,
                bgClass: "",
                iconBgClass: "bg-(--color-slate-soft)",
                iconColorClass: "text-(--color-slate-on-soft)",
                titleColorClass: "text-secondary"
            };
        case PaymentStatusCategory.APPROVED:
            if (status === ApptComputedPaymentStatus.APPROVED_PENDING_RECEIPT) {
                return {
                    icon: Clock,
                    bgClass: "",
                    iconBgClass: "bg-(--color-blue-soft)",
                    iconColorClass: "text-(--color-blue-on-soft)",
                    titleColorClass: "text-blue-700"
                };
            }
            return {
                icon: XCircle,
                bgClass: "",
                iconBgClass: "bg-(--color-slate-soft)",
                iconColorClass: "text-(--color-slate-on-soft)",
                titleColorClass: "text-secondary"
            };
        case PaymentStatusCategory.RECEIVED:
            if (status === ApptComputedPaymentStatus.RECEIVED_CONFIRMED) {
                return {
                    icon: BadgeCheck,
                    bgClass: "",
                    iconBgClass: "bg-(--color-emerald-soft)",
                    iconColorClass: "text-(--color-emerald-on-soft)",
                    titleColorClass: "text-success-700"
                };
            }
            // RECEIVED_CANCELLED
            return {
                icon: XCircle,
                bgClass: "",
                iconBgClass: "bg-(--color-amber-soft)",
                iconColorClass: "text-(--color-amber-on-soft)",
                titleColorClass: "text-amber-700"
            };
        default:
            return {
                icon: IndianRupee,
                bgClass: "",
                iconBgClass: "bg-(--color-slate-soft)",
                iconColorClass: "text-(--color-slate-on-soft)",
                titleColorClass: "text-default"
            };
    }
}
//#endregion
