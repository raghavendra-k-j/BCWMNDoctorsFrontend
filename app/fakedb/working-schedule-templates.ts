import { WorkingScheduleTemplate } from "../domain/availability/models/working-schedule-template";
import { WorkingScheduleWindow } from "../domain/availability/models/working-schedule-window";
import { TimeValue } from "../domain/common/models/time-value";

export const sampleWorkingScheduleTemplates: WorkingScheduleTemplate[] = [
    new WorkingScheduleTemplate({
        id: 1,
        doctorId: 1,
        name: "Standard Weekday Schedule",
        effectiveFromDate: new Date("2025-01-01"),
        effectiveToDate: null,
        slotDurationMinutes: 30,
        bufferBeforeMinutes: 5,
        bufferAfterMinutes: 10,
        isActive: true,
        createdAt: new Date("2024-12-15T09:00:00"),
        updatedAt: new Date("2024-12-15T09:00:00"),
    }),
    new WorkingScheduleTemplate({
        id: 2,
        doctorId: 1,
        name: "Summer Schedule",
        effectiveFromDate: new Date("2025-06-01"),
        effectiveToDate: new Date("2025-08-31"),
        slotDurationMinutes: 45,
        bufferBeforeMinutes: 10,
        bufferAfterMinutes: 15,
        isActive: true,
        createdAt: new Date("2025-05-15T10:00:00"),
        updatedAt: new Date("2025-05-15T10:00:00"),
    }),
    new WorkingScheduleTemplate({
        id: 3,
        doctorId: 2,
        name: "Part-time Schedule",
        effectiveFromDate: new Date("2025-01-01"),
        effectiveToDate: null,
        slotDurationMinutes: 60,
        bufferBeforeMinutes: 15,
        bufferAfterMinutes: 20,
        isActive: true,
        createdAt: new Date("2024-12-20T11:00:00"),
        updatedAt: new Date("2024-12-20T11:00:00"),
    }),
];

export const sampleWorkingScheduleWindows: WorkingScheduleWindow[] = [
    // Template 1 - Standard Weekday Schedule
    new WorkingScheduleWindow({
        id: 1,
        templateId: 1,
        dayOfWeek: 1, // Monday
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("12:00"),
    }),
    new WorkingScheduleWindow({
        id: 2,
        templateId: 1,
        dayOfWeek: 1, // Monday
        startTime: TimeValue.from24Format("14:00"),
        endTime: TimeValue.from24Format("17:00"),
    }),
    new WorkingScheduleWindow({
        id: 3,
        templateId: 1,
        dayOfWeek: 2, // Tuesday
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("12:00"),
    }),
    new WorkingScheduleWindow({
        id: 4,
        templateId: 1,
        dayOfWeek: 2, // Tuesday
        startTime: TimeValue.from24Format("14:00"),
        endTime: TimeValue.from24Format("17:00"),
    }),
    new WorkingScheduleWindow({
        id: 5,
        templateId: 1,
        dayOfWeek: 3, // Wednesday
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("12:00"),
    }),
    new WorkingScheduleWindow({
        id: 6,
        templateId: 1,
        dayOfWeek: 3, // Wednesday
        startTime: TimeValue.from24Format("14:00"),
        endTime: TimeValue.from24Format("17:00"),
    }),
    new WorkingScheduleWindow({
        id: 7,
        templateId: 1,
        dayOfWeek: 4, // Thursday
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("12:00"),
    }),
    new WorkingScheduleWindow({
        id: 8,
        templateId: 1,
        dayOfWeek: 4, // Thursday
        startTime: TimeValue.from24Format("14:00"),
        endTime: TimeValue.from24Format("17:00"),
    }),
    new WorkingScheduleWindow({
        id: 9,
        templateId: 1,
        dayOfWeek: 5, // Friday
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("12:00"),
    }),
    new WorkingScheduleWindow({
        id: 10,
        templateId: 1,
        dayOfWeek: 5, // Friday
        startTime: TimeValue.from24Format("14:00"),
        endTime: TimeValue.from24Format("16:00"),
    }),

    // Template 2 - Summer Schedule
    new WorkingScheduleWindow({
        id: 11,
        templateId: 2,
        dayOfWeek: 1, // Monday
        startTime: TimeValue.from24Format("10:00"),
        endTime: TimeValue.from24Format("13:00"),
    }),
    new WorkingScheduleWindow({
        id: 12,
        templateId: 2,
        dayOfWeek: 2, // Tuesday
        startTime: TimeValue.from24Format("10:00"),
        endTime: TimeValue.from24Format("13:00"),
    }),
    new WorkingScheduleWindow({
        id: 13,
        templateId: 2,
        dayOfWeek: 3, // Wednesday
        startTime: TimeValue.from24Format("10:00"),
        endTime: TimeValue.from24Format("13:00"),
    }),
    new WorkingScheduleWindow({
        id: 14,
        templateId: 2,
        dayOfWeek: 4, // Thursday
        startTime: TimeValue.from24Format("10:00"),
        endTime: TimeValue.from24Format("13:00"),
    }),
    new WorkingScheduleWindow({
        id: 15,
        templateId: 2,
        dayOfWeek: 5, // Friday
        startTime: TimeValue.from24Format("10:00"),
        endTime: TimeValue.from24Format("12:00"),
    }),

    // Template 3 - Part-time Schedule
    new WorkingScheduleWindow({
        id: 16,
        templateId: 3,
        dayOfWeek: 1, // Monday
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("12:00"),
    }),
    new WorkingScheduleWindow({
        id: 17,
        templateId: 3,
        dayOfWeek: 3, // Wednesday
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("12:00"),
    }),
    new WorkingScheduleWindow({
        id: 18,
        templateId: 3,
        dayOfWeek: 5, // Friday
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("11:00"),
    }),
];