import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { ApptDetails } from '@/domain/appt/models/appt-details';
import { RescheduleReqSchema, type CancellationReq, type RescheduleReq } from '@/domain/appt/models/appt-upsert-models';
import { cancelAppointmentEndpoint, confirmAppointmentEndpoint, getAppointmentDetailsEndpoint, getApptCancellationPreviewEndpoint, getApptPaymentInfoEndpoint, rescheduleAppointmentEndpoint } from '@/features/shared/endpoints/apptmgmt';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import { ApptPaymentInfo } from '../models/appt-payment-info';




// export async function getApptDetails(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
//     try {
//         const response = await api.client.get(getAppointmentDetailsEndpoint(apptId));
//         const details = ApptDetails.fromJson(response.data);
//         return ResEither.data(details);
//     }
//     catch (error) {
//         logger.error('Error fetching appointment details:', error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }


// export async function getApptPaymentDetails(apptId: string): Promise<ResEither<AppError, ApptPaymentInfo>> {
//     try {
//         const response = await api.client.get(getApptPaymentInfoEndpoint(apptId));
//         const paymentDetails = ApptPaymentInfo.fromJson(response.data);
//         return ResEither.data(paymentDetails);
//     }
//     catch (error) {
//         logger.error('Error fetching appointment payment details:', error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }


// export async function cancelAppointment(apptId: string, req: CancellationReq): Promise<ResEither<AppError, ApptDetails>> {
//     try {
//         const response = await api.client.post(cancelAppointmentEndpoint(apptId), req);
//         const details = ApptDetails.fromJson(response.data);
//         return ResEither.data(details);
//     }
//     catch (error) {
//         logger.error('Error cancelling appointment:', error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }

// export async function getCancellationContext(apptId: string): Promise<ResEither<AppError, CancellationContext>> {
//     try {
//         const response = await api.client.get(getApptCancellationPreviewEndpoint(apptId));
//         const ctx = CancellationContextSchema.parse(response.data);
//         return ResEither.data(ctx);
//     }
//     catch (error) {
//         logger.error('Error fetching cancellation context:', error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }

// export async function rescheduleAppointment(apptId: string, req: RescheduleReq): Promise<ResEither<AppError, ApptDetails>> {
//     try {
//         const parsedReq = RescheduleReqSchema.parse(req);
//         const response = await api.client.post(rescheduleAppointmentEndpoint(apptId), parsedReq);
//         const details = ApptDetails.fromJson(response.data);
//         return ResEither.data(details);
//     }
//     catch (error) {
//         logger.error('Error rescheduling appointment:', error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }

// export async function confirmAppointment(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
//     try {
//         const res = await api.client.post(confirmAppointmentEndpoint(apptId));
//         return ResEither.data(ApptDetails.fromJson(res.data));
//     }
//     catch (error) {
//         logger.error('Error confirming appointment:', error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }

// /**
//  * Capture payment status from the payment gateway (LaserPay/Razorpay).
//  * This endpoint fetches the latest payment status from the PG and updates
//  * the appointment status accordingly (confirms if paid).
//  */
// export async function capturePayment(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
//     try {
//         const res = await api.client.post(capturePaymentEndpoint(apptId));
//         return ResEither.data(ApptDetails.fromJson(res.data));
//     }
//     catch (error) {
//         logger.error('Error capturing payment:', error);
//         const appError = parseApiError(error);
//         return ResEither.error(appError);
//     }
// }