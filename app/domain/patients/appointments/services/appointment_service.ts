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
    status?: string | string[];        // <- accept string or array
    paymentStatus?: string | string[]; // <- accept string or array
    fromDate?: Date | null;
    toDate?: Date | null;
  }
): Appointment[] => {
  const { searchText, status, paymentStatus, fromDate, toDate } = filters;
  return records.filter((a) => {
    const date = new Date(a.date);
    const matchesSearch =
      !searchText ||
      a.doctor.toLowerCase().includes(searchText.toLowerCase()) ||
      a.visitType.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus =
      !status ||
      (Array.isArray(status) ? status.length === 0 ? true : status.includes(a.status) : a.status === status);

    const matchesPayment =
      !paymentStatus ||
      (Array.isArray(paymentStatus) ? paymentStatus.length === 0 ? true : paymentStatus.includes(a.paymentStatus) : a.paymentStatus === paymentStatus);

    const matchesDate = (!fromDate || date >= fromDate) && (!toDate || date <= toDate);

    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });
};
