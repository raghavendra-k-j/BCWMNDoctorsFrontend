import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
import { DoctorSlot, DoctorInfo, SlotItem, DoctorWithSlots } from "../models/doctor-slot";
import type { Time } from "@/domain/common/types/time";
import { GetDoctorSlotsReq, GetDoctorSlotsRes } from "../models/get-doctor-slots-models";

function getDummyDoctorSlots(): DoctorSlot[] {
    const doctors = [
        { id: "doc-001", name: "Dr. Sarah Johnson", specialization: "Cardiology", experience: 15, consultationFee: 500 },
        { id: "doc-002", name: "Dr. Michael Chen", specialization: "Dermatology", experience: 12, consultationFee: 450 },
        { id: "doc-003", name: "Dr. Emily Davis", specialization: "Pediatrics", experience: 10, consultationFee: 400 },
        { id: "doc-004", name: "Dr. Robert Wilson", specialization: "Orthopedics", experience: 18, consultationFee: 600 },
        { id: "doc-005", name: "Dr. Lisa Brown", specialization: "Gynecology", experience: 14, consultationFee: 550 },
        { id: "doc-006", name: "Dr. David Lee", specialization: "Neurology", experience: 16, consultationFee: 700 },
        { id: "doc-007", name: "Dr. Maria Garcia", specialization: "Ophthalmology", experience: 11, consultationFee: 450 },
        { id: "doc-008", name: "Dr. James Taylor", specialization: "Dentistry", experience: 9, consultationFee: 350 },
        { id: "doc-009", name: "Dr. Anna Martinez", specialization: "Psychiatry", experience: 13, consultationFee: 650 },
        { id: "doc-010", name: "Dr. Thomas Anderson", specialization: "Urology", experience: 17, consultationFee: 600 },
        { id: "doc-011", name: "Dr. Jennifer White", specialization: "General Medicine", experience: 8, consultationFee: 300 },
        { id: "doc-012", name: "Dr. Christopher Harris", specialization: "Radiology", experience: 14, consultationFee: 500 },
    ];

    const timeSlots: { id: number; startTime: Time; endTime: Time }[] = [
        { id: 1, startTime: { hours: 9, minutes: 0 }, endTime: { hours: 9, minutes: 30 } },
        { id: 2, startTime: { hours: 9, minutes: 30 }, endTime: { hours: 10, minutes: 0 } },
        { id: 3, startTime: { hours: 10, minutes: 0 }, endTime: { hours: 10, minutes: 30 } },
        { id: 4, startTime: { hours: 14, minutes: 0 }, endTime: { hours: 14, minutes: 30 } },
        { id: 5, startTime: { hours: 14, minutes: 30 }, endTime: { hours: 15, minutes: 0 } },
        { id: 6, startTime: { hours: 15, minutes: 0 }, endTime: { hours: 15, minutes: 30 } },
    ];

    const slots: DoctorSlot[] = [];

    doctors.forEach((doctor, doctorIndex) => {
        const numSlots = 3 + (doctorIndex % 4);
        const doctorSlots = timeSlots.slice(0, numSlots);

        doctorSlots.forEach((timeSlot) => {
            const doctorInfo = new DoctorInfo({
                id: doctor.id,
                name: doctor.name,
                specialization: doctor.specialization,
                experience: doctor.experience,
                consultationFee: doctor.consultationFee
            });

            const slotItem = new SlotItem({
                id: timeSlot.id,
                startTime: timeSlot.startTime,
                endTime: timeSlot.endTime
            });

            slots.push(new DoctorSlot({
                doctor: doctorInfo,
                slot: slotItem
            }));
        });
    });

    return slots;
}

export async function getDoctorSlots(req: GetDoctorSlotsReq): Promise<ResEither<AppError, GetDoctorSlotsRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));

        const allSlots = getDummyDoctorSlots();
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