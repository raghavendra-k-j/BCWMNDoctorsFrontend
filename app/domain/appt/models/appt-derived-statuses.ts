export enum ApptDerivedStatus {
    PAYMENT_PENDING = "PAYMENT_PENDING",
    RESERVATION_EXPIRED = "RESERVATION_EXPIRED",
    CONFIRMED = "CONFIRMED",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
}

export enum ApptDerivedPaymentStatus {
    NO_CHARGE = "NO_CHARGE",
    PENDING = "PENDING",
    RESERVATION_EXPIRED = "RESERVATION_EXPIRED",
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
};

export const apptPaymentDerivedStatuses: Record<ApptDerivedPaymentStatus, string> = {
    [ApptDerivedPaymentStatus.NO_CHARGE]: "No Charge",
    [ApptDerivedPaymentStatus.PENDING]: "Pending Payment",
    [ApptDerivedPaymentStatus.RESERVATION_EXPIRED]: "Cancelled",
    [ApptDerivedPaymentStatus.PAID]: "Paid",
    [ApptDerivedPaymentStatus.CANCELLED]: "Cancelled",
    [ApptDerivedPaymentStatus.REFUNDED]: "Refunded",
};