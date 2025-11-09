import { FacilityUnavailability } from "../domain/availability/models/facility-unavailability";
import { StaffActor } from "../domain/common/models/staff-actor";
import { TimeValue } from "../domain/common/models/time-value";
import type { StaffId } from "../domain/common/types/staff-id";

export const sampleFacilityAvailabilities: FacilityUnavailability[] = [
    // Multi-day entries (3 total)
    new FacilityUnavailability({
        id: 1,
        reason: "Diwali Festival",
        startDate: new Date("2025-11-01"),
        endDate: new Date("2025-11-05"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 1 as StaffId,
            email: "arjun.sharma@clinic.com",
            firstName: "Arjun",
            lastName: "Sharma"
        }),
        createdAt: new Date("2025-10-15T09:00:00"),
        notes: "Festival of Lights - 5-day celebration with Dhanteras, Kali Chaudas, Diwali, Govardhan Puja, and Bhai Dooj",
    }),
    new FacilityUnavailability({
        id: 2,
        reason: "Annual Facility Maintenance",
        startDate: new Date("2025-06-01"),
        endDate: new Date("2025-06-05"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 2 as StaffId,
            email: "rajesh.menon@clinic.com",
            firstName: "Rajesh",
            lastName: "Menon"
        }),
        createdAt: new Date("2025-05-15T10:00:00"),
        notes: "Comprehensive facility maintenance including HVAC, electrical systems, and medical equipment calibration",
    }),
    new FacilityUnavailability({
        id: 3,
        reason: "Ganesh Chaturthi",
        startDate: new Date("2025-09-07"),
        endDate: new Date("2025-09-17"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 3 as StaffId,
            email: "ananya.iyer@clinic.com",
            firstName: "Ananya",
            lastName: "Iyer"
        }),
        createdAt: new Date("2025-08-20T14:20:00"),
        notes: "Ganesh Chaturthi festival - 11-day celebration with visarjan on the final day",
    }),

    // Single-day entries (17 total)
    new FacilityUnavailability({
        id: 4,
        reason: "Durga Puja",
        startDate: new Date("2025-10-03"),
        endDate: new Date("2025-10-03"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 4 as StaffId,
            email: "priya.patel@clinic.com",
            firstName: "Priya",
            lastName: "Patel"
        }),
        createdAt: new Date("2025-09-20T10:30:00"),
        notes: "Durga Puja celebrations - Maha Saptami",
    }),
    new FacilityUnavailability({
        id: 5,
        reason: "Holi Festival",
        startDate: new Date("2025-03-14"),
        endDate: new Date("2025-03-14"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 5 as StaffId,
            email: "vikram.singh@clinic.com",
            firstName: "Vikram",
            lastName: "Singh"
        }),
        createdAt: new Date("2025-02-20T11:00:00"),
        notes: "Festival of Colors - Rangwali Holi",
    }),
    new FacilityUnavailability({
        id: 6,
        reason: "Pongal Festival",
        startDate: new Date("2025-01-14"),
        endDate: new Date("2025-01-14"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 6 as StaffId,
            email: "karthik.rao@clinic.com",
            firstName: "Karthik",
            lastName: "Rao"
        }),
        createdAt: new Date("2025-01-05T12:00:00"),
        notes: "Harvest festival - Pongal day",
    }),
    new FacilityUnavailability({
        id: 7,
        reason: "Eid al-Fitr",
        startDate: new Date("2025-03-31"),
        endDate: new Date("2025-03-31"),
        isFullDate: false,
        startTime: TimeValue.from24Format("12:00"),
        endTime: TimeValue.from24Format("16:00"),
        creator: new StaffActor({
            id: 7 as StaffId,
            email: "rahman.khan@clinic.com",
            firstName: "Rahman",
            lastName: "Khan"
        }),
        createdAt: new Date("2025-03-25T13:20:00"),
        notes: "Eid celebrations - Afternoon prayers",
    }),
    new FacilityUnavailability({
        id: 8,
        reason: "Navratri",
        startDate: new Date("2025-10-12"),
        endDate: new Date("2025-10-12"),
        isFullDate: false,
        startTime: TimeValue.from24Format("18:00"),
        endTime: TimeValue.from24Format("22:00"),
        creator: new StaffActor({
            id: 8 as StaffId,
            email: "meera.reddy@clinic.com",
            firstName: "Meera",
            lastName: "Reddy"
        }),
        createdAt: new Date("2025-10-01T08:30:00"),
        notes: "Navratri - Evening Garba celebrations",
    }),
    new FacilityUnavailability({
        id: 9,
        reason: "Christmas",
        startDate: new Date("2025-12-25"),
        endDate: new Date("2025-12-25"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 9 as StaffId,
            email: "thomas.fernandes@clinic.com",
            firstName: "Thomas",
            lastName: "Fernandes"
        }),
        createdAt: new Date("2025-12-01T15:45:00"),
        notes: "Christmas Day celebrations",
    }),
    new FacilityUnavailability({
        id: 10,
        reason: "Maha Shivaratri",
        startDate: new Date("2025-02-26"),
        endDate: new Date("2025-02-26"),
        isFullDate: false,
        startTime: TimeValue.from24Format("20:00"),
        endTime: TimeValue.from24Format("23:59"),
        creator: new StaffActor({
            id: 10 as StaffId,
            email: "siddharth.mishra@clinic.com",
            firstName: "Siddharth",
            lastName: "Mishra"
        }),
        createdAt: new Date("2025-02-15T09:15:00"),
        notes: "Maha Shivaratri night-long prayers",
    }),
    new FacilityUnavailability({
        id: 11,
        reason: "Server Migration",
        startDate: new Date("2025-07-15"),
        endDate: new Date("2025-07-15"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 11 as StaffId,
            email: "amit.verma@clinic.com",
            firstName: "Amit",
            lastName: "Verma"
        }),
        createdAt: new Date("2025-07-01T11:30:00"),
        notes: "Critical server migration - Complete system downtime required",
    }),
    new FacilityUnavailability({
        id: 12,
        reason: "Software Upgrade",
        startDate: new Date("2025-08-20"),
        endDate: new Date("2025-08-20"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 12 as StaffId,
            email: "pooja.chopra@clinic.com",
            firstName: "Pooja",
            lastName: "Chopra"
        }),
        createdAt: new Date("2025-08-10T14:00:00"),
        notes: "Major software upgrade including EMR system",
    }),
    new FacilityUnavailability({
        id: 13,
        reason: "Raksha Bandhan",
        startDate: new Date("2025-08-09"),
        endDate: new Date("2025-08-09"),
        isFullDate: false,
        startTime: TimeValue.from24Format("15:00"),
        endTime: TimeValue.from24Format("19:00"),
        creator: new StaffActor({
            id: 13 as StaffId,
            email: "neha.gupta@clinic.com",
            firstName: "Neha",
            lastName: "Gupta"
        }),
        createdAt: new Date("2025-08-01T16:30:00"),
        notes: "Rakhi festival - Evening family celebrations",
    }),
    new FacilityUnavailability({
        id: 14,
        reason: "Electrical Maintenance",
        startDate: new Date("2025-05-10"),
        endDate: new Date("2025-05-10"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 14 as StaffId,
            email: "sneha.desai@clinic.com",
            firstName: "Sneha",
            lastName: "Desai"
        }),
        createdAt: new Date("2025-05-01T08:45:00"),
        notes: "Electrical system maintenance and backup generator testing",
    }),
    new FacilityUnavailability({
        id: 15,
        reason: "Onam Festival",
        startDate: new Date("2025-09-01"),
        endDate: new Date("2025-09-01"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 15 as StaffId,
            email: "deepak.jain@clinic.com",
            firstName: "Deepak",
            lastName: "Jain"
        }),
        createdAt: new Date("2025-08-20T10:00:00"),
        notes: "Onam harvest festival - Traditional Kerala celebrations",
    }),
    new FacilityUnavailability({
        id: 16,
        reason: "Network Upgrade",
        startDate: new Date("2025-04-15"),
        endDate: new Date("2025-04-15"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 16 as StaffId,
            email: "fatima.ahmed@clinic.com",
            firstName: "Fatima",
            lastName: "Ahmed"
        }),
        createdAt: new Date("2025-04-01T12:45:00"),
        notes: "Network infrastructure modernization",
    }),
    new FacilityUnavailability({
        id: 17,
        reason: "Baisakhi Festival",
        startDate: new Date("2025-04-13"),
        endDate: new Date("2025-04-13"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 17 as StaffId,
            email: "gurpreet.singh@clinic.com",
            firstName: "Gurpreet",
            lastName: "Singh"
        }),
        createdAt: new Date("2025-04-01T13:20:00"),
        notes: "Punjab harvest festival and Sikh New Year",
    }),
    new FacilityUnavailability({
        id: 18,
        reason: "HVAC Maintenance",
        startDate: new Date("2025-09-25"),
        endDate: new Date("2025-09-25"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 18 as StaffId,
            email: "ravi.kumar@clinic.com",
            firstName: "Ravi",
            lastName: "Kumar"
        }),
        createdAt: new Date("2025-09-10T11:15:00"),
        notes: "HVAC system maintenance and air purification servicing",
    }),
    new FacilityUnavailability({
        id: 19,
        reason: "Ugadi Festival",
        startDate: new Date("2025-03-30"),
        endDate: new Date("2025-03-30"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 19 as StaffId,
            email: "srinivas.rao@clinic.com",
            firstName: "Srinivas",
            lastName: "Rao"
        }),
        createdAt: new Date("2025-03-20T09:30:00"),
        notes: "Telugu and Kannada New Year - Traditional new year celebrations",
    }),
    new FacilityUnavailability({
        id: 20,
        reason: "Security Upgrade",
        startDate: new Date("2025-11-20"),
        endDate: new Date("2025-11-20"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new StaffActor({
            id: 20 as StaffId,
            email: "kavita.shah@clinic.com",
            firstName: "Kavita",
            lastName: "Shah"
        }),
        createdAt: new Date("2025-11-01T14:30:00"),
        notes: "Security system upgrade including CCTV and access control",
    }),
];