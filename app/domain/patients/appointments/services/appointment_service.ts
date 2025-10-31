import type { Appointment } from "../models/appointment_model";

const dummyAppointments: Appointment[] = [
  {
    id: 1,
    doctor: "Dr. Ramesh",
    visitType: "General Checkup",
    date: "2025-10-22",
    time: "10:30 AM - 11:00 AM",
    status: "Confirmed",
    paymentStatus: "Completed",
  },
  {
    id: 2,
    doctor: "Dr. Anita",
    visitType: "Dermatology",
    date: "2025-10-18",
    time: "02:00 PM - 02:30 PM",
    status: "Cancelled",
    paymentStatus: "Pending",
  },
  {
    id: 3,
    doctor: "Dr. Sunil",
    visitType: "Cardiology",
    date: "2025-10-15",
    time: "11:15 AM - 11:45 AM",
    status: "Rescheduled",
    paymentStatus: "Completed",
  },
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
      // Set toDate to end of day for inclusive range
      const endOfDay = new Date(toDate);
      endOfDay.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && appointmentDate <= endOfDay;
    }

    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });
};