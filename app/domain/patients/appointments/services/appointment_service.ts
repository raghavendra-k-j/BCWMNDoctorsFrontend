import type { Appointment } from "../models/appointment_model";

const dummyAppointments: Appointment[] = [
  {
    id: 1,
    doctor: "Dr. Ramesh",
    visitType: "General Checkup",
    date: "2025-10-22",
    time: "10:30 AM",
    status: "Confirmed",
    paymentStatus: "Completed",
  },
  {
    id: 2,
    doctor: "Dr. Anita",
    visitType: "Dermatology",
    date: "2025-10-18",
    time: "02:00 PM",
    status: "Cancelled",
    paymentStatus: "Pending",
  },
  {
    id: 3,
    doctor: "Dr. Sunil",
    visitType: "Cardiology",
    date: "2025-10-15",
    time: "11:15 AM",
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
    doctor?: string;
    visitType?: string;
    status?: string;
    paymentStatus?: string;
    type?: string;
    fromDate?: Date | null;
    toDate?: Date | null;
  }
): Appointment[] => {
  const { doctor, visitType, status, paymentStatus, fromDate, toDate } = filters;
  return records.filter((a) => {
    const date = new Date(a.date);
    const matchesDoctor = !doctor || a.doctor.toLowerCase().includes(doctor.toLowerCase());
    const matchesVisit = !visitType || a.visitType.toLowerCase().includes(visitType.toLowerCase());
    const matchesStatus = !status || a.status === status;
    const matchesPayment = !paymentStatus || a.paymentStatus === paymentStatus;
    const matchesDate = (!fromDate || date >= fromDate) && (!toDate || date <= toDate);
    return matchesDoctor && matchesVisit && matchesStatus && matchesPayment && matchesDate;
  });
};
