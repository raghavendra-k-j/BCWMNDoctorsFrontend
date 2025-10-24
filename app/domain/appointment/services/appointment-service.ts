import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
import type { Time } from "@/domain/common/types/time";
import { doctorsList, timeSlotsList } from "@/fakedb/appointment-doctor-slots-list";
import { appointmentDetailsJson, appointmentListJson } from "@/fakedb/appointment-list";
import { AppointmentDetails } from "../models/appointment-details";
import { AppointmentListItem } from "../models/appointment-list-item";
import { ConsultationSpecialty } from "../models/consultation-specialty";
import { DoctorInfo, DoctorSlot, DoctorWithSlots, SlotItem } from "../models/doctor-slot";
import { GetDoctorSlotsReq, GetDoctorSlotsRes } from "../models/get-doctor-slots-models";
import { QueryAppointmentsReq, QueryAppointmentsRes } from "../models/query-appointments-models";

const SAMPLE_APPOINTMENTS: AppointmentListItem[] = appointmentListJson.map(AppointmentListItem.fromJson);

export async function getDoctorSlots(req: GetDoctorSlotsReq): Promise<ResEither<AppError, GetDoctorSlotsRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));

        const doctors = doctorsList;
        const timeSlots: { id: number; startTime: Time; endTime: Time }[] = timeSlotsList;

        const allSlots: DoctorSlot[] = [];

        doctors.forEach((doctor, doctorIndex) => {
            const numSlots = 3 + (doctorIndex % 4);
            const doctorSlots = timeSlots.slice(0, numSlots);

            doctorSlots.forEach((timeSlot) => {
                const doctorInfo = new DoctorInfo({
                    id: doctor.id,
                    name: doctor.name,
                    specialization: doctor.specialization,
                    experience: doctor.experience,
                    profilePhoto: doctor.profilePhoto,
                    consultationFee: doctor.consultationFee
                });

                const slotItem = new SlotItem({
                    id: timeSlot.id,
                    startTime: timeSlot.startTime,
                    endTime: timeSlot.endTime
                });

                allSlots.push(new DoctorSlot({
                    doctor: doctorInfo,
                    slot: slotItem
                }));
            });
        });

        let filteredSlots = allSlots;

        if (req.searchQuery) {
            const searchLower = req.searchQuery.toLowerCase();
            filteredSlots = allSlots.filter(slot =>
                slot.doctor.name.toLowerCase().includes(searchLower) ||
                slot.doctor.specialization.toLowerCase().includes(searchLower)
            );
        }

        const doctorsWithSlots = DoctorWithSlots.fromDoctorSlots(filteredSlots);

        const totalItems = doctorsWithSlots.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = startIndex + req.pageSize;
        const paginatedDoctorsWithSlots = doctorsWithSlots.slice(startIndex, endIndex);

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

export function getConsultationTypes(): ConsultationSpecialty[] {
    return [
        new ConsultationSpecialty({ value: 'gynecology', label: 'Gynecology' }),
        new ConsultationSpecialty({ value: 'obstetric', label: 'Obstetric' }),
    ];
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
        return ResEither.data(AppointmentDetails.fromJson(appointmentDetailsJson));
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