import { z } from 'zod';

// Schema for API Appointment response
export const ApiAppointmentSchema = z.object({
    apptId: z.string(),
    slotStartsAt: z.string().transform(str => new Date(str)),
    slotEndsAt: z.string().transform(str => new Date(str)),
    patientName: z.string(),
    doctorFirstName: z.string().nullable().optional(),
    doctorLastName: z.string().nullable().optional(),
    doctorName: z.string().nullable().optional(),
    doctorId: z.union([
        z.number().transform(n => n.toString()),
        z.string(),
        z.undefined().transform(() => 'unknown')
    ]).optional().transform(val => val || 'unknown'),
    status: z.string(),
    paymentStatus: z.string().nullable().optional(),
    apptUid: z.string().nullable().optional(),
    doctorSalutation: z.string().nullable().optional(),
});

export type ApiAppointment = z.infer<typeof ApiAppointmentSchema>;

// Calendar Appointment Model
export interface CalendarAppointment {
    id: string;
    date: Date;
    startTime: string;
    endTime: string;
    patientName: string;
    doctorName: string;
    doctorId: string;
    status: string;
    paymentStatus?: string | null;
    uid: string;
    doctorSalutation: string;
}

// Doctor Model for filter
export interface CalendarDoctor {
    id: string;
    doctorName: string;
}

// Transform API response to Calendar Appointment
export function parseCalendarAppointment(apiAppt: ApiAppointment): CalendarAppointment {
    const startDate = apiAppt.slotStartsAt;
    const endDate = apiAppt.slotEndsAt;

    const firstName = apiAppt.doctorFirstName || '';
    const lastName = apiAppt.doctorLastName || '';
    const salutation = apiAppt.doctorSalutation || '';

    // Use doctorName from API if available, otherwise construct it
    let doctorName = apiAppt.doctorName || '';
    if (!doctorName) {
        doctorName = firstName || lastName || salutation ? ` ${salutation} ${firstName} ${lastName}`.trim() : 'No Doctor';
    }

    // If doctorId is unknown but we have a name, use the name as ID to ensure filtering works
    const doctorId = (apiAppt.doctorId && apiAppt.doctorId !== 'unknown')
        ? apiAppt.doctorId
        : (doctorName !== 'No Doctor' ? doctorName : 'unknown');

    return {
        id: apiAppt.apptId,
        date: startDate,
        startTime: startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        endTime: endDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        patientName: apiAppt.patientName,
        doctorName: doctorName,
        doctorId: doctorId,
        status: apiAppt.status,
        paymentStatus: apiAppt.paymentStatus,
        uid: apiAppt.apptUid || '',
        doctorSalutation: salutation, // <-- populate
    };
}

// Extract unique doctors from appointments
export function extractUniqueDoctors(appointments: CalendarAppointment[]): CalendarDoctor[] {
    return Array.from(
        new Map(
            appointments.map(apt => [apt.doctorId, apt.doctorName])
        ).entries()
    ).map(([id, doctorName]) => ({ id, doctorName }))
        .filter(doctor => doctor.id !== 'unknown'); // Filter out unknown doctors
}