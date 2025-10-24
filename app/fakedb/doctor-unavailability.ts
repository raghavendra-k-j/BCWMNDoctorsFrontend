import { DoctorUnavailability } from "../domain/availability/models/doctor-unavailability";
import { AdminActor } from "../domain/common/models/actor";
import type { UserId } from "../domain/common/types/user-id";

export const sampleDoctorUnavailabilities: DoctorUnavailability[] = [
    new DoctorUnavailability({
        id: 1,
        doctorId: 1,
        startDateTime: new Date("2025-10-25T09:00:00"),
        endDateTime: new Date("2025-10-25T17:00:00"),
        isAvailable: false,
        reason: "Medical Conference",
        creator: new AdminActor({
            id: 1 as UserId,
            email: "admin@clinic.com",
            firstName: "Admin",
            lastName: "User"
        }),
        createdAt: new Date("2025-10-15T10:00:00"),
        updatedAt: new Date("2025-10-15T10:00:00"),
    }),
    new DoctorUnavailability({
        id: 2,
        doctorId: 1,
        startDateTime: new Date("2025-11-01T00:00:00"),
        endDateTime: new Date("2025-11-03T23:59:59"),
        isAvailable: false,
        reason: "Family Vacation",
        creator: new AdminActor({
            id: 1 as UserId,
            email: "admin@clinic.com",
            firstName: "Admin",
            lastName: "User"
        }),
        createdAt: new Date("2025-10-20T14:30:00"),
        updatedAt: new Date("2025-10-20T14:30:00"),
    }),
    new DoctorUnavailability({
        id: 3,
        doctorId: 2,
        startDateTime: new Date("2025-10-30T14:00:00"),
        endDateTime: new Date("2025-10-30T16:00:00"),
        isAvailable: false,
        reason: "Personal Appointment",
        creator: new AdminActor({
            id: 2 as UserId,
            email: "manager@clinic.com",
            firstName: "Clinic",
            lastName: "Manager"
        }),
        createdAt: new Date("2025-10-28T09:15:00"),
        updatedAt: new Date("2025-10-28T09:15:00"),
    }),
    new DoctorUnavailability({
        id: 4,
        doctorId: 1,
        startDateTime: new Date("2025-12-25T00:00:00"),
        endDateTime: new Date("2025-12-25T23:59:59"),
        isAvailable: false,
        reason: "Christmas Holiday",
        creator: new AdminActor({
            id: 1 as UserId,
            email: "admin@clinic.com",
            firstName: "Admin",
            lastName: "User"
        }),
        createdAt: new Date("2025-12-01T11:00:00"),
        updatedAt: new Date("2025-12-01T11:00:00"),
    }),
    new DoctorUnavailability({
        id: 5,
        doctorId: 2,
        startDateTime: new Date("2025-11-15T10:00:00"),
        endDateTime: new Date("2025-11-15T12:00:00"),
        isAvailable: true,
        reason: "Emergency Coverage",
        creator: new AdminActor({
            id: 2 as UserId,
            email: "manager@clinic.com",
            firstName: "Clinic",
            lastName: "Manager"
        }),
        createdAt: new Date("2025-11-10T16:45:00"),
        updatedAt: new Date("2025-11-10T16:45:00"),
    }),
];