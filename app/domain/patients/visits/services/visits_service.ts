// domain/patients/visits/services/visit_service.ts
import type { Visit } from "../models/visit_model";

const dummyVisits: Visit[] = [
  {
    id: 1,
    patient: "John Doe",
    doctor: "Dr. Smith",
    department: "Cardiology",
    date: "2025-10-18",
    time: "10:00 AM - 10:30 AM",
    diagnosis: "Chest Pain",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 2,
    patient: "Jane Patel",
    doctor: "Dr. Ramesh",
    department: "Neurology",
    date: "2025-10-20",
    time: "11:30 AM - 12:00 PM",
    diagnosis: "Migraine",
    status: "Ongoing",
    paymentStatus: "Pending",
  },
  {
    id: 3,
    patient: "Karan Singh",
    doctor: "Dr. Anita",
    department: "Dermatology",
    date: "2025-10-21",
    time: "09:45 AM - 10:15 AM",
    diagnosis: "Skin Allergy",
    status: "Cancelled",
    paymentStatus: "Paid",
  },
];

export const getAllVisits = async (): Promise<Visit[]> => {
  return Promise.resolve(dummyVisits);
};

export const filterVisits = (
  records: Visit[],
  filters: {
    searchText?: string;
    status?: string | string[];
    paymentStatus?: string | string[];
    fromDate?: Date | null;
    toDate?: Date | null;
  }
): Visit[] => {
  const { searchText, status, paymentStatus, fromDate, toDate } = filters;

  return records.filter((v) => {
    const visitDate = new Date(v.date);

    // ✅ Updated to include Department in search
    const matchesSearch =
      !searchText ||
      v.patient.toLowerCase().includes(searchText.toLowerCase()) ||
      v.doctor.toLowerCase().includes(searchText.toLowerCase()) ||
      v.department.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus =
      !status ||
      (Array.isArray(status)
        ? status.length === 0
          ? true
          : status.includes(v.status)
        : v.status === status);

    const matchesPayment =
      !paymentStatus ||
      (Array.isArray(paymentStatus)
        ? paymentStatus.length === 0
          ? true
          : paymentStatus.includes(v.paymentStatus)
        : v.paymentStatus === paymentStatus);

    const matchesDate = (!fromDate || visitDate >= fromDate) && (!toDate || visitDate <= toDate);

    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });
};
