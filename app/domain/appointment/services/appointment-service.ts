import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
import { Amount } from "@/domain/payments/models/amount";
import { PaymentStatus } from "@/domain/payments/models/payment-status";
import { TaxDetails } from "@/domain/payments/models/tax-details";
import { TaxItem } from "@/domain/payments/models/tax-item";
import { doctorWithSlotsJson } from "@/fakedb/appointment-doctor-slots-list";
import { appointmentDetailsJson, appointmentListJson } from "@/fakedb/appointment-list";
import { AppointmentDetails } from "../models/appointment-details";
import { AppointmentListItem } from "../models/appointment-list-item";
import { AppointmentPayment } from "../models/appointment-payment";
import { AppointmentPaymentAttempt } from "../models/appointment-payment-attempt";
import { AppointmentPaymentDetails } from "../models/appointment-payment-details";
import { CancellationMetadata } from "../models/cancellation-metadata";
import { CancellationReq } from "../models/cancellation-req";
import { CancellationRes } from "../models/cancellation-res";
import { ConsultationSpecialty } from "../models/consultation-specialty";
import { DoctorWithSlots } from "../models/doctor-slot";
import { GetDoctorSlotsReq, GetDoctorSlotsRes } from "../models/get-doctor-slots-models";
import { QueryAppointmentsReq, QueryAppointmentsRes } from "../models/query-appointments-models";
import { RescheduleReq } from "../models/reschedule-req";
import { RescheduleRes } from "../models/reschedule-res";

const SAMPLE_APPOINTMENTS: AppointmentListItem[] = appointmentListJson.map(AppointmentListItem.fromJson);
const SAMPLE_APPOINTMENT_DETAILS: AppointmentDetails[] = appointmentListJson.map(AppointmentDetails.fromJson);

export async function getDoctorSlots(req: GetDoctorSlotsReq): Promise<ResEither<AppError, GetDoctorSlotsRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));

        const allDoctorsWithSlots: DoctorWithSlots[] = doctorWithSlotsJson.map(DoctorWithSlots.fromJson);

        let filteredDoctorsWithSlots = allDoctorsWithSlots;

        if (req.searchQuery) {
            const searchLower = req.searchQuery.toLowerCase();
            filteredDoctorsWithSlots = allDoctorsWithSlots.filter(doctorWithSlots =>
                doctorWithSlots.doctor.fullName.toLowerCase().includes(searchLower) ||
                doctorWithSlots.doctor.specialization.toLowerCase().includes(searchLower)
            );
        }

        const totalItems = filteredDoctorsWithSlots.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = startIndex + req.pageSize;
        const paginatedDoctorsWithSlots = filteredDoctorsWithSlots.slice(startIndex, endIndex);

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });

        const response = new GetDoctorSlotsRes({
            items: paginatedDoctorsWithSlots,
            pageInfo
        });

        return ResEither.data(response);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getConsultationTypes(): Promise<ResEither<AppError, ConsultationSpecialty[]>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API delay
        const types = [
            new ConsultationSpecialty({ value: 'gynecology', label: 'Gynecology' }),
            new ConsultationSpecialty({ value: 'obstetric', label: 'Obstetric' }),
        ];
        return ResEither.data(types);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function queryAppointments(req: QueryAppointmentsReq): Promise<ResEither<AppError, QueryAppointmentsRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));

        let filteredAppointments = SAMPLE_APPOINTMENTS;

        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            filteredAppointments = SAMPLE_APPOINTMENTS.filter(appointment =>
                appointment.patient.name.toLowerCase().includes(query) ||
                appointment.doctor.fullName.toLowerCase().includes(query) ||
                appointment.paymentStatus.label.toLowerCase().includes(query) ||
                appointment.status.label.toLowerCase().includes(query)
            );
        }

        if (req.paymentStatus !== null) {
            filteredAppointments = filteredAppointments.filter(appointment => appointment.paymentStatus.value === req.paymentStatus?.value);
        }

        if (req.status !== null) {
            filteredAppointments = filteredAppointments.filter(appointment => appointment.status.value === req.status?.value);
        }

        const totalItems = filteredAppointments.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = startIndex + req.pageSize;
        const items = filteredAppointments.slice(startIndex, endIndex);

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });

        const result = new QueryAppointmentsRes({
            items,
            pageInfo
        });

        return ResEither.data(result);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getAppointmentDetailById(id: number): Promise<ResEither<AppError, AppointmentDetails>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const appointment = SAMPLE_APPOINTMENT_DETAILS.find(apt => apt.id === id);
        if (!appointment) {
            return ResEither.error(AppError.fromAny(new Error('Appointment not found')));
        }
        return ResEither.data(appointment);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function createAppointment(): Promise<ResEither<AppError, AppointmentDetails>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return ResEither.data(AppointmentDetails.fromJson(appointmentDetailsJson));
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getAppointmentPaymentPreview(): Promise<ResEither<AppError, AppointmentPayment>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const subtotal = Amount.fromValue(500);
        const gstAmount = Amount.fromValue(500 * 0.18); // 18% GST
        const totalAmount = Amount.fromValue(500 + 90);
        // Mock payment data
        const payment = new AppointmentPayment({
            subtotal,
            taxDetails: new TaxDetails({
                label: 'GST',
                percentage: 18,
                taxItems: [
                    new TaxItem({
                        code: 'GST',
                        label: 'GST 18%',
                        amount: gstAmount,
                        percentage: 18
                    })
                ]
            }),
            totalAmount
        });
        return ResEither.data(payment);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getCancellationMetadata(appointmentId: number): Promise<ResEither<AppError, CancellationMetadata>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        // Mock cancellation metadata
        const metadata = new CancellationMetadata({
            maxRefundAmount: Amount.fromValue(500),
            defaultRefundAmount: Amount.fromValue(400),
            minRefundAmount: Amount.fromValue(50),
            canEditRefundAmount: false,
        });
        return ResEither.data(metadata);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function cancelAppointment(req: CancellationReq): Promise<ResEither<AppError, CancellationRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Mock cancellation response
        const response = new CancellationRes({
            success: true,
        });
        return ResEither.data(response);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function rescheduleAppointment(req: RescheduleReq): Promise<ResEither<AppError, RescheduleRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Mock reschedule response
        const response = new RescheduleRes({
            success: true,
        });
        return ResEither.data(response);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}


export async function getAppointmentPaymentDetails(appointmentId: number): Promise<ResEither<AppError, AppointmentPaymentDetails>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 500));

        // Find the appointment by ID
        const appointmentJson = appointmentListJson.find(apt => apt.id === appointmentId);
        if (!appointmentJson) {
            return ResEither.error(AppError.fromAny(new Error('Appointment not found')));
        }

        // Extract payment data from the appointment
        const paymentData = appointmentJson.payment;

        // Create domain objects from the payment data
        const subtotal = Amount.fromValue(paymentData.subtotal);
        const taxDetails = new TaxDetails({
            label: paymentData.taxDetails.label,
            percentage: paymentData.taxDetails.percentage,
            taxItems: paymentData.taxDetails.taxItems.map(taxItem => new TaxItem({
                code: taxItem.code,
                label: taxItem.label,
                amount: Amount.fromValue(taxItem.amount),
                percentage: taxItem.percentage
            }))
        });
        const totalAmount = Amount.fromValue(paymentData.totalAmount);

        const appointmentPayment = new AppointmentPayment({
            subtotal,
            taxDetails,
            totalAmount
        });

        // Create payment attempts from the data
        const paymentAttempts: AppointmentPaymentAttempt[] = paymentData.paymentAttempts.map(attempt => new AppointmentPaymentAttempt({
            id: attempt.id,
            paymentMethod: attempt.paymentMethod,
            amount: Amount.fromValue(attempt.amount),
            status: attempt.status,
            transactionId: attempt.transactionId,
            attemptedAt: new Date(attempt.attemptedAt),
            completedAt: attempt.completedAt ? new Date(attempt.completedAt) : null,
            failureReason: attempt.failureReason
        }));

        // Determine payment status from the appointment
        let paymentStatus: PaymentStatus;
        switch (appointmentJson.paymentStatus) {
            case 'COMPLETED':
                paymentStatus = PaymentStatus.COMPLETED;
                break;
            case 'PENDING':
                paymentStatus = PaymentStatus.PENDING;
                break;
            case 'REFUNDED':
                paymentStatus = PaymentStatus.REFUNDED;
                break;
            default:
                paymentStatus = PaymentStatus.PENDING;
        }

        // Find successful payment item
        const successfulPaymentItem = paymentData.successfulPaymentItem ? new AppointmentPaymentAttempt({
            id: paymentData.successfulPaymentItem.id,
            paymentMethod: paymentData.successfulPaymentItem.paymentMethod,
            amount: Amount.fromValue(paymentData.successfulPaymentItem.amount),
            status: paymentData.successfulPaymentItem.status,
            transactionId: paymentData.successfulPaymentItem.transactionId,
            attemptedAt: new Date(paymentData.successfulPaymentItem.attemptedAt),
            completedAt: paymentData.successfulPaymentItem.completedAt ? new Date(paymentData.successfulPaymentItem.completedAt) : null
        }) : null;

        const paymentDetails = new AppointmentPaymentDetails({
            appointmentPayment,
            paymentAttempts,
            paymentStatus,
            successfulPaymentItem
        });

        return ResEither.data(paymentDetails);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}