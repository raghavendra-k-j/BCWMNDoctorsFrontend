import type { MultiSelectFilterOption } from '@/features/shared/components/datatable';

export enum ApptDerivedStatus {
    PAYMENT_PENDING = "PAYMENT_PENDING",
    RESERVATION_EXPIRED = "RESERVATION_EXPIRED",
    CONFIRMED = "CONFIRMED",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
    EXPIRED = "EXPIRED",
}

export enum ApptDerivedUserStatus {
    PAYMENT_PENDING = "PAYMENT_PENDING",
    CONFIRMED = "CONFIRMED",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
    EXPIRED = "EXPIRED",
}


export enum ApptDerivedPaymentStatus {
    NO_CHARGE = "NO_CHARGE",
    PENDING = "PENDING",
    RESERVATION_EXPIRED = "RESERVATION_EXPIRED",
    PAID = "PAID",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED",
}


export enum ApptPaymentDerivedUserStatus {
    NO_CHARGE = "NO_CHARGE",
    PENDING = "PENDING",
    PAID = "PAID",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED",
}


export const apptDerivedUserStatuses: Record<ApptDerivedStatus, string> = {
    [ApptDerivedStatus.PAYMENT_PENDING]: "Pending Payment",
    [ApptDerivedStatus.RESERVATION_EXPIRED]: "Cancelled",
    [ApptDerivedStatus.CONFIRMED]: "Confirmed",
    [ApptDerivedStatus.COMPLETED]: "Completed",
    [ApptDerivedStatus.CANCELLED]: "Cancelled",
    [ApptDerivedStatus.EXPIRED]: "Expired",
};

export const apptPaymentDerivedStatuses: Record<ApptDerivedPaymentStatus, string> = {
    [ApptDerivedPaymentStatus.NO_CHARGE]: "No Charge",
    [ApptDerivedPaymentStatus.PENDING]: "Pending Payment",
    [ApptDerivedPaymentStatus.RESERVATION_EXPIRED]: "Cancelled",
    [ApptDerivedPaymentStatus.PAID]: "Paid",
    [ApptDerivedPaymentStatus.CANCELLED]: "Cancelled",
    [ApptDerivedPaymentStatus.REFUNDED]: "Refunded",
};

/**
 * Payment status filter options for the MultiSelectFilter component.
 * Uses direct 1-to-1 mapping between display keys and backend statuses.
 * The "Cancelled" status consolidation (CANCELLED + RESERVATION_EXPIRED) is handled
 * at the data/service layer, not in the filter UI.
 */
export const apptPaymentStatusFilterOptions: MultiSelectFilterOption[] = [
    { key: "NO_CHARGE", label: "No Charge" },
    { key: "PENDING", label: "Pending Payment" },
    { key: "PAID", label: "Paid" },
    { key: "CANCELLED", label: "Cancelled" },
    { key: "REFUNDED", label: "Refunded" },
];