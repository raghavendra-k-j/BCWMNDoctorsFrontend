import { z } from 'zod';

// Schema for API Appointment response
export const ApiAppointmentSchema = z.object({
    apptId: z.string(),
    apptCode: z.string(),
    slotStartsAt: z.string().transform(str => new Date(str)),
    slotEndsAt: z.string().transform(str => new Date(str)),
    patientName: z.string(),
    doctorFirstName: z.string(),
    doctorLastName: z.string(),
    doctorId: z.union([
        z.number().transform(n => n.toString()),
        z.string(),
        z.undefined().transform(() => 'unknown')
    ]).optional().transform(val => val || 'unknown'),
    status: z.string(),
    paymentStatus: z.string(),
    apptUid: z.string(),
});

export type ApiAppointment = z.infer<typeof ApiAppointmentSchema>;

// Calendar Appointment Model
export interface CalendarAppointment {
    id: string;
    code: string;
    date: Date;
    startTime: string;
    endTime: string;
    patientName: string;
    doctorName: string;
    doctorId: string;
    status: string;
    paymentStatus: string;
    uid: string;
}

// Doctor Model for filter
export interface CalendarDoctor {
    id: string;
    name: string;
}

// Transform API response to Calendar Appointment
export function parseCalendarAppointment(apiAppt: ApiAppointment): CalendarAppointment {
    const startDate = apiAppt.slotStartsAt;
    const endDate = apiAppt.slotEndsAt;
    
    return {
        id: apiAppt.apptId,
        code: apiAppt.apptCode,
        date: startDate,
        startTime: startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        endTime: endDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        patientName: apiAppt.patientName,
        doctorName: `Dr. ${apiAppt.doctorFirstName} ${apiAppt.doctorLastName}`,
        doctorId: apiAppt.doctorId,
        status: apiAppt.status,
        paymentStatus: apiAppt.paymentStatus,
        uid: apiAppt.apptUid
    };
}

// Extract unique doctors from appointments
export function extractUniqueDoctors(appointments: CalendarAppointment[]): CalendarDoctor[] {
    return Array.from(
        new Map(
            appointments.map(apt => [apt.doctorId, apt.doctorName])
        ).entries()
    ).map(([id, name]) => ({ id, name }))
    .filter(doctor => doctor.id !== 'unknown'); // Filter out unknown doctors
}