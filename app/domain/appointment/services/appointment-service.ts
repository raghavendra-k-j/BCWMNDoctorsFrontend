import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
import { DoctorSlot, DoctorInfo, SlotItem, DoctorWithSlots } from "../models/doctor-slot";
import type { Time } from "@/domain/common/types/time";
import { GetDoctorSlotsReq, GetDoctorSlotsRes } from "../models/get-doctor-slots-models";
import { ConsultationType } from "../models/consultation-type";
import { QueryAppointmentsReq, QueryAppointmentsRes } from "../models/query-appointments-models";
import { AppointmentListItem } from "../models/appointment-list-item";
import { AppointmentSlot } from "../models/appointment-slot";
import { PatientBase } from "@/domain/common/models/patient-base";
import { DoctorBase } from "@/domain/common/models/doctor-base";
import { AppointmentPaymentStatus } from "../models/appointment-payment-status";
import { AppointmentStatus } from "../models/appointment-status";
import { Slot } from "../models/slot";
import { AppointmentDetails } from "../models/appointment-details";
import { AdminActor } from "@/domain/common/models/actor";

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

const SAMPLE_APPOINTMENTS: AppointmentListItem[] = [
    // Appointments with Dr. Latha Venkataram
    new AppointmentListItem(
        1,
        new PatientBase({ id: 1, name: "Priya Sharma" }),
        new DoctorBase({ id: 1, firstName: "Latha", lastName: "Venkataram" }),
        new AppointmentSlot({
            date: new Date("2025-10-14"),
            slot: new Slot({ id: 1, startTime: { hours: 10, minutes: 0 }, endTime: { hours: 11, minutes: 0 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-10")
    ),
    new AppointmentListItem(
        2,
        new PatientBase({ id: 2, name: "Anjali Gupta" }),
        new DoctorBase({ id: 1, firstName: "Latha", lastName: "Venkataram" }),
        new AppointmentSlot({
            date: new Date("2025-10-15"),
            slot: new Slot({ id: 2, startTime: { hours: 11, minutes: 30 }, endTime: { hours: 12, minutes: 30 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-12")
    ),

    // Appointments with Dr. Shreelakshmi G
    new AppointmentListItem(
        3,
        new PatientBase({ id: 3, name: "Kavita Singh" }),
        new DoctorBase({ id: 2, firstName: "Shreelakshmi", lastName: "G" }),
        new AppointmentSlot({
            date: new Date("2025-10-16"),
            slot: new Slot({ id: 3, startTime: { hours: 9, minutes: 15 }, endTime: { hours: 10, minutes: 15 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-08")
    ),
    new AppointmentListItem(
        4,
        new PatientBase({ id: 4, name: "Meera Patel" }),
        new DoctorBase({ id: 2, firstName: "Shreelakshmi", lastName: "G" }),
        new AppointmentSlot({
            date: new Date("2025-10-17"),
            slot: new Slot({ id: 4, startTime: { hours: 14, minutes: 0 }, endTime: { hours: 15, minutes: 0 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-14")
    ),

    // Appointments with Dr. Vinutha G
    new AppointmentListItem(
        5,
        new PatientBase({ id: 5, name: "Sunita Kumar" }),
        new DoctorBase({ id: 3, firstName: "Vinutha", lastName: "G" }),
        new AppointmentSlot({
            date: new Date("2025-10-18"),
            slot: new Slot({ id: 5, startTime: { hours: 10, minutes: 30 }, endTime: { hours: 11, minutes: 30 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-09")
    ),

    // Appointments with Dr. Srimathy Raman
    new AppointmentListItem(
        6,
        new PatientBase({ id: 6, name: "Rekha Jain" }),
        new DoctorBase({ id: 4, firstName: "Srimathy", lastName: "Raman" }),
        new AppointmentSlot({
            date: new Date("2025-10-19"),
            slot: new Slot({ id: 6, startTime: { hours: 15, minutes: 0 }, endTime: { hours: 16, minutes: 0 } })
        }),
        AppointmentPaymentStatus.REFUNDED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-11")
    ),
    new AppointmentListItem(
        7,
        new PatientBase({ id: 7, name: "Poonam Agarwal" }),
        new DoctorBase({ id: 4, firstName: "Srimathy", lastName: "Raman" }),
        new AppointmentSlot({
            date: new Date("2025-10-20"),
            slot: new Slot({ id: 7, startTime: { hours: 9, minutes: 0 }, endTime: { hours: 10, minutes: 0 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-15")
    ),

    // Appointments with Dr. Saritha Mudium
    new AppointmentListItem(
        8,
        new PatientBase({ id: 8, name: "Deepa Reddy" }),
        new DoctorBase({ id: 5, firstName: "Saritha", lastName: "Mudium" }),
        new AppointmentSlot({
            date: new Date("2025-10-21"),
            slot: new Slot({ id: 8, startTime: { hours: 11, minutes: 0 }, endTime: { hours: 12, minutes: 0 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-13")
    ),

    // Appointments with Dr. Prakruthi K.P.
    new AppointmentListItem(
        9,
        new PatientBase({ id: 9, name: "Nandini Iyer" }),
        new DoctorBase({ id: 6, firstName: "Prakruthi", lastName: "K.P." }),
        new AppointmentSlot({
            date: new Date("2025-10-22"),
            slot: new Slot({ id: 9, startTime: { hours: 14, minutes: 30 }, endTime: { hours: 15, minutes: 30 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-16")
    ),

    // Appointments with Dr. Reena Lethicia
    new AppointmentListItem(
        10,
        new PatientBase({ id: 10, name: "Rashmi Desai" }),
        new DoctorBase({ id: 7, firstName: "Reena", lastName: "Lethicia" }),
        new AppointmentSlot({
            date: new Date("2025-10-23"),
            slot: new Slot({ id: 10, startTime: { hours: 10, minutes: 0 }, endTime: { hours: 11, minutes: 0 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-17")
    ),

    // Appointments with Dr. Neelam Saraswat
    new AppointmentListItem(
        11,
        new PatientBase({ id: 11, name: "Kiran Bhat" }),
        new DoctorBase({ id: 8, firstName: "Neelam", lastName: "Saraswat" }),
        new AppointmentSlot({
            date: new Date("2025-10-24"),
            slot: new Slot({ id: 11, startTime: { hours: 15, minutes: 30 }, endTime: { hours: 16, minutes: 30 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-18")
    ),

    // Appointments with Dr. Bhargavi Brahmakal
    new AppointmentListItem(
        12,
        new PatientBase({ id: 12, name: "Anita Rao" }),
        new DoctorBase({ id: 9, firstName: "Bhargavi", lastName: "Brahmakal" }),
        new AppointmentSlot({
            date: new Date("2025-10-25"),
            slot: new Slot({ id: 12, startTime: { hours: 9, minutes: 30 }, endTime: { hours: 10, minutes: 30 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-19")
    ),

    // Appointments with Dr. Padmaja T.J.
    new AppointmentListItem(
        13,
        new PatientBase({ id: 13, name: "Vidya Menon" }),
        new DoctorBase({ id: 10, firstName: "Padmaja", lastName: "T.J." }),
        new AppointmentSlot({
            date: new Date("2025-10-26"),
            slot: new Slot({ id: 13, startTime: { hours: 11, minutes: 30 }, endTime: { hours: 12, minutes: 30 } })
        }),
        AppointmentPaymentStatus.REFUNDED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-20")
    ),

    // Appointments with Dr. Ashwini J A
    new AppointmentListItem(
        14,
        new PatientBase({ id: 14, name: "Lakshmi Nair" }),
        new DoctorBase({ id: 11, firstName: "Ashwini", lastName: "J A" }),
        new AppointmentSlot({
            date: new Date("2025-10-27"),
            slot: new Slot({ id: 14, startTime: { hours: 14, minutes: 0 }, endTime: { hours: 15, minutes: 0 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-21")
    ),

    // Appointments with Dr. Ramya Priya
    new AppointmentListItem(
        15,
        new PatientBase({ id: 15, name: "Geetha Krishnan" }),
        new DoctorBase({ id: 12, firstName: "Ramya", lastName: "Priya" }),
        new AppointmentSlot({
            date: new Date("2025-10-28"),
            slot: new Slot({ id: 15, startTime: { hours: 10, minutes: 30 }, endTime: { hours: 11, minutes: 30 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-22")
    ),

    // Appointments with Dr. Vinita Udupa
    new AppointmentListItem(
        16,
        new PatientBase({ id: 16, name: "Shobha Hegde" }),
        new DoctorBase({ id: 13, firstName: "Vinita", lastName: "Udupa" }),
        new AppointmentSlot({
            date: new Date("2025-10-29"),
            slot: new Slot({ id: 16, startTime: { hours: 15, minutes: 0 }, endTime: { hours: 16, minutes: 0 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-23")
    ),

    // Appointments with Dr Ashwitha Gundmi
    new AppointmentListItem(
        17,
        new PatientBase({ id: 17, name: "Madhavi Joshi" }),
        new DoctorBase({ id: 14, firstName: "Ashwitha", lastName: "Gundmi" }),
        new AppointmentSlot({
            date: new Date("2025-10-30"),
            slot: new Slot({ id: 17, startTime: { hours: 9, minutes: 0 }, endTime: { hours: 10, minutes: 0 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-24")
    ),

    // Appointments with Dr. Sowmya Sadanandappa
    new AppointmentListItem(
        18,
        new PatientBase({ id: 18, name: "Indira Balasubramanian" }),
        new DoctorBase({ id: 15, firstName: "Sowmya", lastName: "Sadanandappa" }),
        new AppointmentSlot({
            date: new Date("2025-10-31"),
            slot: new Slot({ id: 18, startTime: { hours: 11, minutes: 0 }, endTime: { hours: 12, minutes: 0 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-25")
    ),

    // Appointments with Dr. Sai Keerthana Setty
    new AppointmentListItem(
        19,
        new PatientBase({ id: 19, name: "Radhika Srinivasan" }),
        new DoctorBase({ id: 16, firstName: "Sai Keerthana", lastName: "Setty" }),
        new AppointmentSlot({
            date: new Date("2025-11-01"),
            slot: new Slot({ id: 19, startTime: { hours: 14, minutes: 30 }, endTime: { hours: 15, minutes: 30 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-26")
    ),

    // Appointments with Dr. Varsha V Kumar
    new AppointmentListItem(
        20,
        new PatientBase({ id: 20, name: "Kavitha Venkatesh" }),
        new DoctorBase({ id: 17, firstName: "Varsha V", lastName: "Kumar" }),
        new AppointmentSlot({
            date: new Date("2025-11-02"),
            slot: new Slot({ id: 20, startTime: { hours: 10, minutes: 0 }, endTime: { hours: 11, minutes: 0 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-27")
    ),

    // Additional appointments for more variety
    new AppointmentListItem(
        21,
        new PatientBase({ id: 21, name: "Aruna Subramanian" }),
        new DoctorBase({ id: 1, firstName: "Latha", lastName: "Venkataram" }),
        new AppointmentSlot({
            date: new Date("2025-11-03"),
            slot: new Slot({ id: 21, startTime: { hours: 15, minutes: 30 }, endTime: { hours: 16, minutes: 30 } })
        }),
        AppointmentPaymentStatus.REFUNDED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-28")
    ),

    new AppointmentListItem(
        22,
        new PatientBase({ id: 22, name: "Bhavana Rajan" }),
        new DoctorBase({ id: 3, firstName: "Vinutha", lastName: "G" }),
        new AppointmentSlot({
            date: new Date("2025-11-04"),
            slot: new Slot({ id: 22, startTime: { hours: 9, minutes: 30 }, endTime: { hours: 10, minutes: 30 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-29")
    ),

    new AppointmentListItem(
        23,
        new PatientBase({ id: 23, name: "Chitra Narayanan" }),
        new DoctorBase({ id: 5, firstName: "Saritha", lastName: "Mudium" }),
        new AppointmentSlot({
            date: new Date("2025-11-05"),
            slot: new Slot({ id: 23, startTime: { hours: 11, minutes: 30 }, endTime: { hours: 12, minutes: 30 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-10-30")
    ),

    new AppointmentListItem(
        24,
        new PatientBase({ id: 24, name: "Divya Chandrasekhar" }),
        new DoctorBase({ id: 7, firstName: "Reena", lastName: "Lethicia" }),
        new AppointmentSlot({
            date: new Date("2025-11-06"),
            slot: new Slot({ id: 24, startTime: { hours: 14, minutes: 0 }, endTime: { hours: 15, minutes: 0 } })
        }),
        AppointmentPaymentStatus.COMPLETED,
        AppointmentStatus.CONFIRMED,
        new Date("2025-10-31")
    ),

    new AppointmentListItem(
        25,
        new PatientBase({ id: 25, name: "Esha Mahadevan" }),
        new DoctorBase({ id: 9, firstName: "Bhargavi", lastName: "Brahmakal" }),
        new AppointmentSlot({
            date: new Date("2025-11-07"),
            slot: new Slot({ id: 25, startTime: { hours: 10, minutes: 30 }, endTime: { hours: 11, minutes: 30 } })
        }),
        AppointmentPaymentStatus.PENDING,
        AppointmentStatus.INITIATED,
        new Date("2025-11-01")
    )
];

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

export async function getAppointmentDetailById(req: { appointmentId: number }): Promise<ResEither<AppError, AppointmentDetails>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Dummy data for demonstration
        const dummyAppointment = new AppointmentDetails({
            id: req.appointmentId,
            patient: new PatientBase({
                id: 1 as any,
                name: "Amit Sharma"
            }),
            doctor: new DoctorBase({
                id: 1 as any,
                firstName: "Dr. Latha",
                lastName: "Venkataram"
            }),
            appointmentSlot: new AppointmentSlot({
                date: new Date("2025-10-20"),
                slot: new Slot({
                    id: 1,
                    startTime: { hours: 10, minutes: 0 },
                    endTime: { hours: 10, minutes: 30 }
                })
            }),
            paymentStatus: AppointmentPaymentStatus.PENDING,
            status: AppointmentStatus.CONFIRMED,
            consultationType: new ConsultationType({ value: "general", label: "General Consultation" }),
            reason: "Routine check-up",
            symptoms: "Mild headache and fatigue",
            creator: new AdminActor({
                id: 1 as any,
                email: "admin@example.com",
                firstName: "Admin",
                lastName: "User"
            }),
            createdAt: new Date("2025-10-15"),
            updater: new AdminActor({
                id: 1 as any,
                email: "admin@example.com",
                firstName: "Admin",
                lastName: "User"
            }),
            updatedAt: new Date("2025-10-15")
        });

        return ResEither.data(dummyAppointment);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}