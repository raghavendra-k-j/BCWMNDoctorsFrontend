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
    bgClassName: "bg-amber-50",
    fgClassName: "text-amber-700",
    borderClassName: "border-amber-200",
    hoverBgClassName: "hover:bg-amber-50",
    hoverFgClassName: "hover:text-amber-700",
    label: "Pending Payment",
    value: ApptDerivedUserStatus.PAYMENT_PENDING,
};

const APPT_STATUS_CONFIRMED_UI: ApptStatusUIConfig = {
    bgClassName: "bg-blue-50",
    fgClassName: "text-blue-700",
    borderClassName: "border-blue-200",
    hoverBgClassName: "hover:bg-blue-50",
    hoverFgClassName: "hover:text-blue-700",
    label: "Confirmed",
    value: ApptDerivedUserStatus.CONFIRMED,
};

const APPT_STATUS_COMPLETED_UI: ApptStatusUIConfig = {
    bgClassName: "bg-emerald-50",
    fgClassName: "text-emerald-700",
    borderClassName: "border-emerald-200",
    hoverBgClassName: "hover:bg-emerald-50",
    hoverFgClassName: "hover:text-emerald-700",
    label: "Completed",
    value: ApptDerivedUserStatus.COMPLETED,
};

const APPT_STATUS_CANCELLED_UI: ApptStatusUIConfig = {
    bgClassName: "bg-red-50",
    fgClassName: "text-red-700",
    borderClassName: "border-red-200",
    hoverBgClassName: "hover:bg-red-50",
    hoverFgClassName: "hover:text-red-700",
    label: "Cancelled",
    value: ApptDerivedUserStatus.CANCELLED,
};

const APPT_STATUS_EXPIRED_UI: ApptStatusUIConfig = {
    bgClassName: "bg-gray-50",
    fgClassName: "text-gray-700",
    borderClassName: "border-gray-200",
    hoverBgClassName: "hover:bg-gray-50",
    hoverFgClassName: "hover:text-gray-700",
    label: "Expired",
    value: ApptDerivedUserStatus.EXPIRED,
};
//#endregion

export const apptStatusUIConfigs: Record<ApptDerivedUserStatus, ApptStatusUIConfig> = {
    [ApptDerivedUserStatus.PAYMENT_PENDING]: APPT_STATUS_PENDING_PAYMENT_UI,
    [ApptDerivedUserStatus.CONFIRMED]: APPT_STATUS_CONFIRMED_UI,
    [ApptDerivedUserStatus.COMPLETED]: APPT_STATUS_COMPLETED_UI,
    [ApptDerivedUserStatus.CANCELLED]: APPT_STATUS_CANCELLED_UI,
    [ApptDerivedUserStatus.EXPIRED]: APPT_STATUS_EXPIRED_UI,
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
    badgeBgClassName: "bg-slate-100",
    badgeFgClassName: "text-slate-700",
    borderClassName: "border-slate-200",
    hoverBgClassName: "hover:bg-slate-100",
    hoverFgClassName: "hover:text-slate-700",
    label: "No Charge",
    value: ApptPaymentDerivedUserStatus.NO_CHARGE,
};

export const APPT_PAYMENT_STATUS_PENDING_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-amber-50",
    badgeFgClassName: "text-amber-700",
    borderClassName: "border-amber-200",
    hoverBgClassName: "hover:bg-amber-50",
    hoverFgClassName: "hover:text-amber-700",
    label: "Pending Payment",
    value: ApptPaymentDerivedUserStatus.PENDING,
};

export const APPT_PAYMENT_STATUS_PAID_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-emerald-50",
    badgeFgClassName: "text-emerald-700",
    borderClassName: "border-emerald-200",
    hoverBgClassName: "hover:bg-emerald-50",
    hoverFgClassName: "hover:text-emerald-700",
    label: "Paid",
    value: ApptPaymentDerivedUserStatus.PAID,
};

export const APPT_PAYMENT_STATUS_CANCELLED_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-red-50",
    badgeFgClassName: "text-red-700",
    borderClassName: "border-red-200",
    hoverBgClassName: "hover:bg-red-50",
    hoverFgClassName: "hover:text-red-700",
    label: "Cancelled",
    value: ApptPaymentDerivedUserStatus.CANCELLED,
};

export const APPT_PAYMENT_STATUS_REFUNDED_UI: ApptPaymentStatusUIConfig = {
    badgeBgClassName: "bg-purple-50",
    badgeFgClassName: "text-purple-700",
    borderClassName: "border-purple-200",
    hoverBgClassName: "hover:bg-purple-50",
    hoverFgClassName: "hover:text-purple-700",
    label: "Refunded",
    value: ApptPaymentDerivedUserStatus.REFUNDED,
};

export const apptPaymentStatusUIConfigs: Record<ApptPaymentDerivedUserStatus, ApptPaymentStatusUIConfig> = {
    [ApptPaymentDerivedUserStatus.NO_CHARGE]: APPT_PAYMENT_STATUS_NO_CHARGE_UI,
    [ApptPaymentDerivedUserStatus.PENDING]: APPT_PAYMENT_STATUS_PENDING_UI,
    [ApptPaymentDerivedUserStatus.PAID]: APPT_PAYMENT_STATUS_PAID_UI,
    [ApptPaymentDerivedUserStatus.CANCELLED]: APPT_PAYMENT_STATUS_CANCELLED_UI,
    [ApptPaymentDerivedUserStatus.REFUNDED]: APPT_PAYMENT_STATUS_REFUNDED_UI,
};

// #region Report upload status
export type ReportUploadStatusUiConfig = {
    badgeBgClassName: string;
    badgeFgClassName: string;
    borderClassName: string;
    label: string;
    value: MedicalRecordsStatus;
};


export const REPORT_STATUS_NO_UI: ReportUploadStatusUiConfig = {
    badgeBgClassName: "bg-gray-50",
    badgeFgClassName: "text-gray-700",
    borderClassName: "border-gray-200",
    label: "No",
    value: MedicalRecordsStatus.NO,
};

export const REPORT_STATUS_UPLOADED_UI: ReportUploadStatusUiConfig = {
    badgeBgClassName: "bg-emerald-50",
    badgeFgClassName: "text-emerald-700",
    borderClassName: "border-emerald-200",
    label: "Uploaded",
    value: MedicalRecordsStatus.UPLOADED,
};

export const REPORT_STATUS_PENDING_UI: ReportUploadStatusUiConfig = {
    badgeBgClassName: "bg-amber-50",
    badgeFgClassName: "text-amber-700",
    borderClassName: "border-amber-200",
    label: "Pending",
    value: MedicalRecordsStatus.PENDING,
};

export const reportUploadStatusUIConfigs: Record<MedicalRecordsStatus, ReportUploadStatusUiConfig> = {
    [MedicalRecordsStatus.NO]: REPORT_STATUS_NO_UI,
    [MedicalRecordsStatus.UPLOADED]: REPORT_STATUS_UPLOADED_UI,
    [MedicalRecordsStatus.PENDING]: REPORT_STATUS_PENDING_UI,
};
// #endregion
