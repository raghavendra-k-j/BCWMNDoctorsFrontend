import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
import { DoctorSlot, DoctorInfo, SlotItem, DoctorWithSlots } from "../models/doctor-slot";
import type { Time } from "@/domain/common/types/time";
import { GetDoctorSlotsReq, GetDoctorSlotsRes } from "../models/get-doctor-slots-models";
import { ConsultationType } from "../models/consultation-type";

function getDummyDoctorSlots(): DoctorSlot[] {
    const doctors = [
        { id: "doc-001", name: "Dr. Latha Venkataram", specialization: "Obstetrics & Gynecology", experience: 20, consultationFee: 800, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-46.png" },
        { id: "doc-002", name: "Dr. Shreelakshmi G", specialization: "Obstetrics & Gynecology", experience: 15, consultationFee: 700, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-47.png" },
        { id: "doc-003", name: "Dr. Vinutha G", specialization: "Obstetrics & Gynecology", experience: 12, consultationFee: 650, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-48.png" },
        { id: "doc-004", name: "Dr. Srimathy Raman", specialization: "Obstetrics & Gynecology", experience: 18, consultationFee: 750, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-49.png" },
        { id: "doc-005", name: "Dr. Saritha Mudium", specialization: "Obstetrics & Gynecology", experience: 14, consultationFee: 680, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-52.png" },
        { id: "doc-006", name: "Dr. Prakruthi K.P.", specialization: "Obstetrics & Gynecology", experience: 13, consultationFee: 720, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-53.png" },
        { id: "doc-007", name: "Dr. Reena Lethicia", specialization: "Obstetrics & Gynecology", experience: 11, consultationFee: 690, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-54.png" },
        { id: "doc-008", name: "Dr. Neelam Saraswat", specialization: "Obstetrics & Gynecology", experience: 16, consultationFee: 730, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-55.png" },
        { id: "doc-009", name: "Dr. Bhargavi Brahmakal", specialization: "Obstetrics & Gynecology", experience: 15, consultationFee: 710, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-56.png" },
        { id: "doc-010", name: "Dr. Padmaja T.J.", specialization: "Obstetrics & Gynecology", experience: 12, consultationFee: 660, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-57.png" },
        { id: "doc-011", name: "Dr. Ashwini J A", specialization: "Obstetrics & Gynecology", experience: 14, consultationFee: 740, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-58.png" },
        { id: "doc-012", name: "Dr. Ramya Priya", specialization: "Obstetrics & Gynecology", experience: 10, consultationFee: 670, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-59.png" },
        { id: "doc-013", name: "Dr. Vinita Udupa", specialization: "Obstetrics & Gynecology", experience: 17, consultationFee: 780, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner.png" },
        { id: "doc-014", name: "Dr Ashwitha Gundmi", specialization: "Obstetrics & Gynecology", experience: 13, consultationFee: 700, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-1.png" },
        { id: "doc-015", name: "Dr. Sowmya Sadanandappa", specialization: "Obstetrics & Gynecology", experience: 16, consultationFee: 750, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-2.png" },
        { id: "doc-016", name: "Dr. Sai Keerthana Setty", specialization: "Physiotherapy", experience: 8, consultationFee: 400, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-60.png" },
        { id: "doc-017", name: "Dr. Varsha V Kumar", specialization: "Physiotherapy", experience: 9, consultationFee: 420, profilePhoto: "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-3.png" },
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
                profilePhoto: doctor.profilePhoto,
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

export function getConsultationTypes(): ConsultationType[] {
    return [
        new ConsultationType({ value: 'gynecology', label: 'Gynecology' }),
        new ConsultationType({ value: 'obstetric', label: 'Obstetric' }),
    ];
}