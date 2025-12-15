import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { ApptDetails } from '@/domain/appt/models/appt-details';
import { ApptListItemSchema, type ApptListItem } from '@/domain/appt/models/appt-list-item';
import { CreateApptReqSchema, type ApptCancelMetaData, type CancellationReq, type CreateApptReq, type RescheduleReq } from '@/domain/appt/models/appt-upsert-models';
import type { DoctorSlotListItem } from '@/domain/appt/models/doctor-slot';
import { DoctorSlotListItemSchema } from '@/domain/appt/models/doctor-slot';
import { QueryApptsReqSchema, type QueryApptsReq } from '@/domain/appt/models/query-appt-models';
import { QueryDoctorSlotsReqSchema, type QueryDoctorSlotsReq } from '@/domain/appt/models/query-doctor-slots-models';
import { PagedRes } from '@/domain/common/models/paged-res';
import { appointmentsAvailabilitySearchEndpoint, apptConfigurationsEndpoint, cancelAppointmentEndpoint, confirmAppointmentEndpoint, createAppointmentEndpoint, getAppointmentDetailsEndpoint, getApptPaymentInfoEndpoint, queryAppointmentsEndpoint } from '@/features/shared/endpoints/apptmgmt';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import { ApptConfigurationsSchema, type ApptConfigurations } from '../models/appt-configurations';
import { ApptPaymentInfo } from '../models/appt-payment-info';
import type { ConsultationSpecialty } from '../models/consultation-specialty';

export async function getApptConfigurations(): Promise<ResEither<AppError, ApptConfigurations>> {
    try {
        const response = await api.client.get(apptConfigurationsEndpoint);
        const configurations = ApptConfigurationsSchema.parse(response.data);
        return ResEither.data(configurations);
    }
    catch (error) {
        logger.error('Error fetching appointment configurations:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function queryAppointmentsAvailabilitySearch(req: QueryDoctorSlotsReq): Promise<ResEither<AppError, PagedRes<DoctorSlotListItem>>> {
    try {
        const parsedReq = QueryDoctorSlotsReqSchema.parse(req);
        const response = await api.client.post(appointmentsAvailabilitySearchEndpoint, parsedReq);
        const result = PagedRes.fromJson(response.data, DoctorSlotListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error querying doctor slots:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function createAppointment(req: CreateApptReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const parsedReq = CreateApptReqSchema.parse(req);
        const response = await api.client.post(createAppointmentEndpoint, parsedReq);
        const details = ApptDetails.fromJson(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error creating appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function queryAppts(req: QueryApptsReq): Promise<ResEither<AppError, PagedRes<ApptListItem>>> {
    try {
        const parsedReq = QueryApptsReqSchema.parse(req);
        const response = await api.client.post(queryAppointmentsEndpoint, parsedReq);
        const result = PagedRes.fromJson(response.data, ApptListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error querying appointments:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getApptDetails(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const response = await api.client.get(getAppointmentDetailsEndpoint(apptId));
        const details = ApptDetails.fromJson(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error fetching appointment details:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function getApptPaymentDetails(apptId: string): Promise<ResEither<AppError, ApptPaymentInfo>> {
    try {
        const response = await api.client.get(getApptPaymentInfoEndpoint(apptId));
        const paymentDetails = ApptPaymentInfo.fromJson(response.data);
        return ResEither.data(paymentDetails);
    }
    catch (error) {
        logger.error('Error fetching appointment payment details:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function cancelAppointment(apptId: string, req: CancellationReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const response = await api.client.post(cancelAppointmentEndpoint(apptId), req);
        const details = ApptDetails.fromJson(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error cancelling appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getCancellationMetadata(appointmentId: string): Promise<ResEither<AppError, ApptCancelMetaData>> {
    try {
        const metadata: ApptCancelMetaData = {
            maxRefundAmount: 500,
            defaultRefundAmount: 100,
            minRefundAmount: 0,
            canEditRefundAmount: true,
        }
        return ResEither.data(metadata);
    }
    catch (error) {
        logger.error('Error retrieving cancellation metadata:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function rescheduleAppointment(req: RescheduleReq): Promise<ResEither<AppError, ApptDetails>> {
    // Dummy implementation: return the appointment details using existing endpoint
    return getApptDetails(req.appointmentId);
}


export async function getConsulationTypes(): Promise<ResEither<AppError, ConsultationSpecialty[]>> {
    try {
        const specialties: ConsultationSpecialty[] = [
            { value: 'gynecology', label: 'Gynecology' },
            { value: 'obstetrics', label: 'Obstetrics' },
        ];
        return ResEither.data(specialties);
    }
    catch (error) {
        logger.error('Error fetching consultation types:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function confirmAppointment(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const res = await api.client.post(confirmAppointmentEndpoint(apptId));
        return ResEither.data(ApptDetails.fromJson(res.data));
    }
    catch (error) {
        logger.error('Error confirming appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}