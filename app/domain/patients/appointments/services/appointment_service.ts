import type { Appointment } from "../models/appointment_model"; 

const dummyAppointments: Appointment[] = [
  { id: 1, doctor: "Dr. Ramesh", visitType: "General Checkup", date: "2025-10-22", time: "10:30 AM", status: "CONFIRMED", paymentStatus: "SUCCESS" },
  { id: 2, doctor: "Dr. Anita", visitType: "Dermatology", date: "2025-10-18", time: "02:00 PM", status: "CANCELLED", paymentStatus: "FAILED" },
  { id: 3, doctor: "Dr. Sunil", visitType: "Cardiology", date: "2025-10-15", time: "11:15 AM", status: "RESHEDULED", paymentStatus: "SUCCESS" },
  { id: 4, doctor: "Dr. Meena", visitType: "Pediatrics", date: "2025-10-10", time: "09:30 AM", status: "CONFIRMED", paymentStatus: "SUCCESS" },
  { id: 5, doctor: "Dr. Ajay", visitType: "Neurology", date: "2025-10-25", time: "03:00 PM", status: "CONFIRMED", paymentStatus: "SUCCESS" },
  { id: 6, doctor: "Dr. Priya", visitType: "ENT", date: "2025-09-29", time: "01:00 PM", status: "CANCELLED", paymentStatus: "SUCCESS" },
  { id: 7, doctor: "Dr. Raj", visitType: "Orthopedics", date: "2025-10-02", time: "04:00 PM", status: "CONFIRMED", paymentStatus: "SUCCESS"},
  { id: 8, doctor: "Dr. Sneha", visitType: "Gynaecology", date: "2025-09-20", time: "12:00 PM", status: "CONFIRMED", paymentStatus: "FAILED" },
  { id: 9, doctor: "Dr. Kiran", visitType: "Cardiology", date: "2025-10-05", time: "10:00 AM", status: "RESHEDULED", paymentStatus: "FAILED" },
  { id: 10, doctor: "Dr. Nisha", visitType: "General Checkup", date: "2025-10-28", time: "11:00 AM", status: "CONFIRMED", paymentStatus: "SUCCESS" },
  { id: 11, doctor: "Dr. Rakesh", visitType: "Dermatology", date: "2025-10-30", time: "05:00 PM", status: "CONFIRMED", paymentStatus: "SUCCESS" },
  { id: 12, doctor: "Dr. Ritu", visitType: "ENT", date: "2025-10-12", time: "09:00 AM", status: "CANCELLED", paymentStatus: "PROCESSING" },
  { id: 13, doctor: "Dr. Neeraj", visitType: "Cardiology", date: "2025-10-14", time: "03:15 PM", status: "CONFIRMED", paymentStatus: "SUCCESS" },
  { id: 14, doctor: "Dr. Suresh", visitType: "Orthopedics", date: "2025-09-18", time: "04:30 PM", status: "CONFIRMED", paymentStatus: "PROCESSING" },
  { id: 15, doctor: "Dr. Manisha", visitType: "Pediatrics", date: "2025-09-24", time: "02:45 PM", status: "CANCELLED", paymentStatus: "INITIATED" },
  { id: 16, doctor: "Dr. Aditya", visitType: "Neurology", date: "2025-10-04", time: "01:30 PM", status: "CONFIRMED", paymentStatus: "INITIATED" },
  { id: 17, doctor: "Dr. Varsha", visitType: "Dermatology", date: "2025-10-26", time: "02:15 PM", status: "CONFIRMED", paymentStatus: "PROCESSING" },
  { id: 18, doctor: "Dr. Arjun", visitType: "General Checkup", date: "2025-09-15", time: "10:00 AM", status: "CANCELLED", paymentStatus: "PROCESSING" },
  { id: 19, doctor: "Dr. Kavita", visitType: "Cardiology", date: "2025-10-01", time: "11:30 AM", status: "RESHEDULED", paymentStatus: "SUCCESS" },
  { id: 20, doctor: "Dr. Nitin", visitType: "Orthopedics", date: "2025-10-19", time: "03:45 PM", status: "CONFIRMED", paymentStatus: "PROCESSING" },
  { id: 21, doctor: "Dr. Rekha", visitType: "ENT", date: "2025-09-21", time: "12:15 PM", status: "CANCELLED", paymentStatus: "SUCCESS" },
  { id: 22, doctor: "Dr. Deepak", visitType: "Neurology", date: "2025-10-08", time: "09:45 AM", status: "CONFIRMED", paymentStatus: "CANCELLED" },
  { id: 23, doctor: "Dr. Jaya", visitType: "Gynaecology", date: "2025-09-30", time: "02:00 PM", status: "RESHEDULED", paymentStatus: "SUCCESS" },
  { id: 24, doctor: "Dr. Pooja", visitType: "Dermatology", date: "2025-10-20", time: "04:30 PM", status: "CONFIRMED", paymentStatus: "CANCELLED" },
  { id: 25, doctor: "Dr. Vinod", visitType: "Cardiology", date: "2025-10-29", time: "10:30 AM", status: "CONFIRMED", paymentStatus: "CANCELLED" },
];


export const getAllAppointments = async (): Promise<Appointment[]> => {
  return Promise.resolve(dummyAppointments);
};

export const filterAppointments = (
  records: Appointment[],
  filters: {
    searchText?: string;
    status?: string | string[];
    paymentStatus?: string | string[];
    fromDate?: Date | null;
    toDate?: Date | null;
  }
): Appointment[] => {
  const { searchText, status, paymentStatus, fromDate, toDate } = filters;
  
  return records.filter((appointment) => {
    const appointmentDate = new Date(appointment.date);
    
    // Search filter
    const matchesSearch =
      !searchText ||
      appointment.doctor.toLowerCase().includes(searchText.toLowerCase()) ||
      appointment.visitType.toLowerCase().includes(searchText.toLowerCase());

    // Status filter
    const matchesStatus =
      !status ||
      (Array.isArray(status)
        ? status.length === 0 || status.includes(appointment.status)
        : appointment.status === status);

    // Payment status filter
    const matchesPayment =
      !paymentStatus ||
      (Array.isArray(paymentStatus)
        ? paymentStatus.length === 0 || paymentStatus.includes(appointment.paymentStatus)
        : appointment.paymentStatus === paymentStatus);

    // Date range filter
    let matchesDate = true;
    if (fromDate) {
      matchesDate = matchesDate && appointmentDate >= fromDate;
    }
    if (toDate) {
      const endOfDay = new Date(toDate);
      endOfDay.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && appointmentDate <= endOfDay;
    }

    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });
};

// appointment_service.ts - Update to parse the wrapper
import {
  ApptListResponseSchema,
  type ApptListItem,
} from "../models/appointszod";
import { ResEither } from "@/core/utils/res-either";
import { logger } from "@/core/utils/logger";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { AppError } from "@/core/error/app-error";

export async function getAppointmentById(
  apptId: string
): Promise<ResEither<AppError, ApptListItem[]>> {
  try {
    const response = await api.client.post(
      `/dev/api/v2/appointments/query`, 
      {}
    );

    // Parse the full response including the wrapper
    const parsed = ApptListResponseSchema.parse(response.data);

    // Return just the content array
    return ResEither.data(parsed.content);
  } catch (error) {
    logger.error("Error fetching appointment by ID:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}