import { ApptDerivedPaymentStatus, ApptDerivedUserStatus, ApptPaymentDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";

//#region Appt Derived 
export type ApptStatusUIConfig = {
    bgClassName: string;
    fgClassName: string;
    borderClassName: string;
    hoverBgClassName: string;
    hoverFgClassName: string;
    label: string;
    value: ApptDerivedUserStatus;
};

//#region Status Configurations
const APPT_STATUS_PENDING_PAYMENT_UI: ApptStatusUIConfig = {
    bgClassName: "bg-warning-100/50",
    fgClassName: "text-warning-700",
    borderClassName: "border-warning-200",
    hoverBgClassName: "hover:bg-warning-100/50",
    hoverFgClassName: "hover:text-warning-700",
    label: "Pending Payment",
    value: ApptDerivedUserStatus.PAYMENT_PENDING,
};

const APPT_STATUS_CONFIRMED_UI: ApptStatusUIConfig = {
    bgClassName: "bg-primary-100/50",
    fgClassName: "text-primary-700",
    borderClassName: "border-primary-200",
    hoverBgClassName: "hover:bg-primary-100/50",
    hoverFgClassName: "hover:text-primary-700",
    label: "Confirmed",
    value: ApptDerivedUserStatus.CONFIRMED,
};

const APPT_STATUS_COMPLETED_UI: ApptStatusUIConfig = {
    bgClassName: "bg-success-100/50",
    fgClassName: "text-success-700",
    borderClassName: "border-success-200",
    hoverBgClassName: "hover:bg-success-100/50",
    hoverFgClassName: "hover:text-success-700",
    label: "Completed",
    value: ApptDerivedUserStatus.COMPLETED,
};

const APPT_STATUS_CANCELLED_UI: ApptStatusUIConfig = {
    bgClassName: "bg-destructive-100/50",
    fgClassName: "text-destructive-700",
    borderClassName: "border-destructive-200",
    hoverBgClassName: "hover:bg-destructive-100/50",
    hoverFgClassName: "hover:text-destructive-700",
    label: "Cancelled",
    value: ApptDerivedUserStatus.CANCELLED,
};
//#endregion

export const apptStatusUIConfigs: Record<ApptDerivedUserStatus, ApptStatusUIConfig> = {
    [ApptDerivedUserStatus.PAYMENT_PENDING]: APPT_STATUS_PENDING_PAYMENT_UI,
    [ApptDerivedUserStatus.CONFIRMED]: APPT_STATUS_CONFIRMED_UI,
    [ApptDerivedUserStatus.COMPLETED]: APPT_STATUS_COMPLETED_UI,
    [ApptDerivedUserStatus.CANCELLED]: APPT_STATUS_CANCELLED_UI,
};
//#endregion

export type ApptPaymentStatusUIConfig = {
    badgeBgClassName: string;
    badgeFgClassName: string;
    borderClassName: string;
    hoverBgClassName: string;
    hoverFgClassName: string;
    label: string;
    value: ApptPaymentDerivedUserStatus;
};

export const APPT_PAYMENT_STATUS_NO_CHARGE_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-neutral-100/50",
    badgeFgClassName: "text-neutral-700",
    borderClassName: "border-neutral-200",
    hoverBgClassName: "hover:bg-neutral-100/50",
    hoverFgClassName: "hover:text-neutral-700",
    label: "No Charge",
    value: ApptPaymentDerivedUserStatus.NO_CHARGE,
};

export const APPT_PAYMENT_STATUS_PENDING_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-warning-100/50",
    badgeFgClassName: "text-warning-700",
    borderClassName: "border-warning-200",
    hoverBgClassName: "hover:bg-warning-100/50",
    hoverFgClassName: "hover:text-warning-700",
    label: "Pending Payment",
    value: ApptPaymentDerivedUserStatus.PENDING,
};

export const APPT_PAYMENT_STATUS_PAID_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-success-100/50",
    badgeFgClassName: "text-success-700",
    borderClassName: "border-success-200",
    hoverBgClassName: "hover:bg-success-100/50",
    hoverFgClassName: "hover:text-success-700",
    label: "Paid",
    value: ApptPaymentDerivedUserStatus.PAID,
};

export const APPT_PAYMENT_STATUS_CANCELLED_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-destructive-100/50",
    badgeFgClassName: "text-destructive-700",
    borderClassName: "border-destructive-200",
    hoverBgClassName: "hover:bg-destructive-100/50",
    hoverFgClassName: "hover:text-destructive-700",
    label: "Cancelled",
    value: ApptPaymentDerivedUserStatus.CANCELLED,
};

export const APPT_PAYMENT_STATUS_REFUNDED_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-info-100/50",
    badgeFgClassName: "text-info-700",
    borderClassName: "border-info-200",
    hoverBgClassName: "hover:bg-info-100/50",
    hoverFgClassName: "hover:text-info-700",
    label: "Refunded",
    value: ApptPaymentDerivedUserStatus.REFUNDED,
};

export const apptPaymentStatusUIConfigs: Record<ApptDerivedPaymentStatus, ApptPaymentStatusUIConfig> = {
    [ApptDerivedPaymentStatus.NO_CHARGE]: APPT_PAYMENT_STATUS_NO_CHARGE_UI,
    [ApptDerivedPaymentStatus.PENDING]: APPT_PAYMENT_STATUS_PENDING_UI,
    [ApptDerivedPaymentStatus.PAID]: APPT_PAYMENT_STATUS_PAID_UI,
    [ApptDerivedPaymentStatus.CANCELLED]: APPT_PAYMENT_STATUS_CANCELLED_UI,
    [ApptDerivedPaymentStatus.REFUNDED]: APPT_PAYMENT_STATUS_REFUNDED_UI,
    [ApptDerivedPaymentStatus.RESERVATION_EXPIRED]: APPT_PAYMENT_STATUS_CANCELLED_UI,
};

// #region Report upload status
export type ReportUploadStatusUiConfig = {
    badgeBgClassName: string;
    badgeFgClassName: string;
    label: string;
    value: MedicalRecordsStatus;
};


export const REPORT_STATUS_NO_UI: ReportUploadStatusUiConfig = {
    badgeBgClassName: "bg-gray-50",
    badgeFgClassName: "text-gray-700",
    label: "No",
    value: MedicalRecordsStatus.NO,
};

export const REPORT_STATUS_UPLOADED_UI: ReportUploadStatusUiConfig = {
    badgeBgClassName: "bg-emerald-50",
    badgeFgClassName: "text-emerald-700",
    label: "Uploaded",
    value: MedicalRecordsStatus.UPLOADED,
};

export const REPORT_STATUS_PENDING_UI: ReportUploadStatusUiConfig = {
    badgeBgClassName: "bg-amber-50",
    badgeFgClassName: "text-amber-700",
    label: "Pending",
    value: MedicalRecordsStatus.PENDING,
};

export const reportUploadStatusUIConfigs: Record<MedicalRecordsStatus, ReportUploadStatusUiConfig> = {
    [MedicalRecordsStatus.NO]: REPORT_STATUS_NO_UI,
    [MedicalRecordsStatus.UPLOADED]: REPORT_STATUS_UPLOADED_UI,
    [MedicalRecordsStatus.PENDING]: REPORT_STATUS_PENDING_UI,
};
// #endregion
