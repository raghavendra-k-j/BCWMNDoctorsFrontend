import { FacilityUnavailability } from "../domain/availability/models/facility-unavailability";
import { AdminActor } from "../domain/common/models/actor";
import { TimeValue } from "../domain/common/models/time-value";
import type { UserId } from "../domain/common/types/user-id";

export const sampleFacilityAvailabilities: FacilityUnavailability[] = [
    // National Holidays
    new FacilityUnavailability({
        id: 1,
        reason: "Republic Day",
        startDate: new Date("2025-01-26"),
        endDate: new Date("2025-01-26"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 1 as UserId,
            email: "arjun.sharma@clinic.com",
            firstName: "Arjun",
            lastName: "Sharma"
        }),
        createdAt: new Date("2024-12-15T09:00:00"),
        notes: "National holiday - Republic Day celebrations",
    }),
    new FacilityUnavailability({
        id: 2,
        reason: "Holi Festival",
        startDate: new Date("2025-03-14"),
        endDate: new Date("2025-03-14"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 2 as UserId,
            email: "priya.patel@clinic.com",
            firstName: "Priya",
            lastName: "Patel"
        }),
        createdAt: new Date("2025-02-20T10:30:00"),
        notes: "Festival of Colors - Full day closure",
    }),
    new FacilityUnavailability({
        id: 3,
        reason: "Eid al-Fitr",
        startDate: new Date("2025-03-31"),
        endDate: new Date("2025-03-31"),
        isFullDate: false,
        startTime: TimeValue.from24Format("12:00"),
        endTime: TimeValue.from24Format("16:00"),
        creator: new AdminActor({
            id: 3 as UserId,
            email: "rahman.khan@clinic.com",
            firstName: "Rahman",
            lastName: "Khan"
        }),
        createdAt: new Date("2025-03-25T11:00:00"),
        notes: "Eid celebrations - Afternoon closure only",
    }),
    new FacilityUnavailability({
        id: 4,
        reason: "Maharashtra Day",
        startDate: new Date("2025-05-01"),
        endDate: new Date("2025-05-01"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 4 as UserId,
            email: "sneha.desai@clinic.com",
            firstName: "Sneha",
            lastName: "Desai"
        }),
        createdAt: new Date("2025-04-20T08:45:00"),
        notes: "State holiday - Maharashtra Formation Day",
    }),
    new FacilityUnavailability({
        id: 5,
        reason: "Independence Day",
        startDate: new Date("2025-08-15"),
        endDate: new Date("2025-08-15"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 1 as UserId,
            email: "arjun.sharma@clinic.com",
            firstName: "Arjun",
            lastName: "Sharma"
        }),
        createdAt: new Date("2025-08-01T10:00:00"),
        notes: "National holiday - Independence Day",
    }),
    new FacilityUnavailability({
        id: 6,
        reason: "Janmashtami",
        startDate: new Date("2025-08-17"),
        endDate: new Date("2025-08-17"),
        isFullDate: false,
        startTime: TimeValue.from24Format("18:00"),
        endTime: TimeValue.from24Format("22:00"),
        creator: new AdminActor({
            id: 5 as UserId,
            email: "vikram.singh@clinic.com",
            firstName: "Vikram",
            lastName: "Singh"
        }),
        createdAt: new Date("2025-08-10T14:20:00"),
        notes: "Krishna Janmashtami - Evening celebrations",
    }),
    new FacilityUnavailability({
        id: 7,
        reason: "Ganesh Chaturthi",
        startDate: new Date("2025-08-29"),
        endDate: new Date("2025-08-29"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 6 as UserId,
            email: "ananya.iyer@clinic.com",
            firstName: "Ananya",
            lastName: "Iyer"
        }),
        createdAt: new Date("2025-08-15T09:30:00"),
        notes: "Ganesh Chaturthi festival - Full day closure",
    }),
    new FacilityUnavailability({
        id: 8,
        reason: "Gandhi Jayanti",
        startDate: new Date("2025-10-02"),
        endDate: new Date("2025-10-02"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 2 as UserId,
            email: "priya.patel@clinic.com",
            firstName: "Priya",
            lastName: "Patel"
        }),
        createdAt: new Date("2025-09-25T11:15:00"),
        notes: "Mahatma Gandhi's birthday - National holiday",
    }),
    new FacilityUnavailability({
        id: 9,
        reason: "Dussehra",
        startDate: new Date("2025-10-02"),
        endDate: new Date("2025-10-02"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 7 as UserId,
            email: "deepak.jain@clinic.com",
            firstName: "Deepak",
            lastName: "Jain"
        }),
        createdAt: new Date("2025-09-28T10:00:00"),
        notes: "Vijayadashami festival celebrations",
    }),
    new FacilityUnavailability({
        id: 10,
        reason: "Diwali",
        startDate: new Date("2025-10-20"),
        endDate: new Date("2025-10-20"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 8 as UserId,
            email: "meera.reddy@clinic.com",
            firstName: "Meera",
            lastName: "Reddy"
        }),
        createdAt: new Date("2025-10-10T08:30:00"),
        notes: "Diwali festival - Festival of Lights",
    }),

    // Regional Holidays and Special Closures
    new FacilityUnavailability({
        id: 11,
        reason: "Pongal Festival",
        startDate: new Date("2025-01-15"),
        endDate: new Date("2025-01-15"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 9 as UserId,
            email: "karthik.rao@clinic.com",
            firstName: "Karthik",
            lastName: "Rao"
        }),
        createdAt: new Date("2025-01-05T12:00:00"),
        notes: "Harvest festival - Tamil Nadu regional holiday",
    }),
    new FacilityUnavailability({
        id: 12,
        reason: "Good Friday",
        startDate: new Date("2025-04-18"),
        endDate: new Date("2025-04-18"),
        isFullDate: false,
        startTime: TimeValue.from24Format("14:00"),
        endTime: TimeValue.from24Format("17:00"),
        creator: new AdminActor({
            id: 10 as UserId,
            email: "thomas.fernandes@clinic.com",
            firstName: "Thomas",
            lastName: "Fernandes"
        }),
        createdAt: new Date("2025-04-10T15:45:00"),
        notes: "Good Friday observances - Partial day closure",
    }),
    new FacilityUnavailability({
        id: 13,
        reason: "Buddha Purnima",
        startDate: new Date("2025-05-12"),
        endDate: new Date("2025-05-12"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 11 as UserId,
            email: "siddharth.mishra@clinic.com",
            firstName: "Siddharth",
            lastName: "Mishra"
        }),
        createdAt: new Date("2025-05-01T09:15:00"),
        notes: "Buddha's birthday celebration",
    }),
    new FacilityUnavailability({
        id: 14,
        reason: "Bakrid/Eid al-Adha",
        startDate: new Date("2025-06-07"),
        endDate: new Date("2025-06-07"),
        isFullDate: false,
        startTime: TimeValue.from24Format("10:00"),
        endTime: TimeValue.from24Format("14:00"),
        creator: new AdminActor({
            id: 3 as UserId,
            email: "rahman.khan@clinic.com",
            firstName: "Rahman",
            lastName: "Khan"
        }),
        createdAt: new Date("2025-06-01T13:20:00"),
        notes: "Eid al-Adha prayers and celebrations",
    }),
    new FacilityUnavailability({
        id: 15,
        reason: "Raksha Bandhan",
        startDate: new Date("2025-08-09"),
        endDate: new Date("2025-08-09"),
        isFullDate: false,
        startTime: TimeValue.from24Format("15:00"),
        endTime: TimeValue.from24Format("19:00"),
        creator: new AdminActor({
            id: 12 as UserId,
            email: "neha.gupta@clinic.com",
            firstName: "Neha",
            lastName: "Gupta"
        }),
        createdAt: new Date("2025-08-01T16:30:00"),
        notes: "Rakhi festival - Evening family time",
    }),

    // Facility Maintenance and Special Events
    new FacilityUnavailability({
        id: 16,
        reason: "Annual Equipment Maintenance",
        startDate: new Date("2025-02-15"),
        endDate: new Date("2025-02-15"),
        isFullDate: false,
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("13:00"),
        creator: new AdminActor({
            id: 13 as UserId,
            email: "rajesh.menon@clinic.com",
            firstName: "Rajesh",
            lastName: "Menon"
        }),
        createdAt: new Date("2025-02-01T10:00:00"),
        notes: "Quarterly medical equipment calibration and maintenance",
    }),
    new FacilityUnavailability({
        id: 17,
        reason: "Staff Training Program",
        startDate: new Date("2025-04-05"),
        endDate: new Date("2025-04-05"),
        isFullDate: false,
        startTime: TimeValue.from24Format("08:00"),
        endTime: TimeValue.from24Format("12:00"),
        creator: new AdminActor({
            id: 14 as UserId,
            email: "pooja.chopra@clinic.com",
            firstName: "Pooja",
            lastName: "Chopra"
        }),
        createdAt: new Date("2025-03-25T14:00:00"),
        notes: "Quarterly staff training on new medical protocols",
    }),
    new FacilityUnavailability({
        id: 18,
        reason: "Building Renovation",
        startDate: new Date("2025-07-10"),
        endDate: new Date("2025-07-10"),
        isFullDate: true,
        startTime: null,
        endTime: null,
        creator: new AdminActor({
            id: 15 as UserId,
            email: "amit.verma@clinic.com",
            firstName: "Amit",
            lastName: "Verma"
        }),
        createdAt: new Date("2025-06-20T11:30:00"),
        notes: "Infrastructure upgrade - Waiting area renovation",
    }),
    new FacilityUnavailability({
        id: 19,
        reason: "Year-End Closure",
        startDate: new Date("2025-12-31"),
        endDate: new Date("2025-12-31"),
        isFullDate: false,
        startTime: TimeValue.from24Format("14:00"),
        endTime: TimeValue.from24Format("18:00"),
        creator: new AdminActor({
            id: 1 as UserId,
            email: "arjun.sharma@clinic.com",
            firstName: "Arjun",
            lastName: "Sharma"
        }),
        createdAt: new Date("2025-12-15T09:00:00"),
        notes: "Year-end accounting and inventory - Early closure",
    }),
    new FacilityUnavailability({
        id: 20,
        reason: "Muharram",
        startDate: new Date("2025-07-07"),
        endDate: new Date("2025-07-07"),
        isFullDate: false,
        startTime: TimeValue.from24Format("11:00"),
        endTime: TimeValue.from24Format("15:00"),
        creator: new AdminActor({
            id: 16 as UserId,
            email: "fatima.ahmed@clinic.com",
            firstName: "Fatima",
            lastName: "Ahmed"
        }),
        createdAt: new Date("2025-06-28T12:45:00"),
        notes: "Islamic New Year observances",
    }),
];