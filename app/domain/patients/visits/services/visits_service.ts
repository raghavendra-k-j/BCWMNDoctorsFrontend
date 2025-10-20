// domain/patients/visits/services/visit_service.ts
import type { Visit } from "../models/visit_model";

const dummyVisits: Visit[] = [
  {
    id: 1,
    patient: "John Doe",
    doctor: "Dr. Smith",
    department: "Cardiology",
    date: "2025-10-18",
    time: "10:00 AM",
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
    time: "11:30 AM",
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
    time: "09:45 AM",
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
    patient?: string;
    doctor?: string;
    department?: string;
    status?: string;
    paymentStatus?: string;
    fromDate?: Date | null;
    toDate?: Date | null;
  }
): Visit[] => {
  const { patient, doctor, department, status, paymentStatus, fromDate, toDate } = filters;

  return records.filter((v) => {
    const visitDate = new Date(v.date);
    const matchesPatient = !patient || v.patient.toLowerCase().includes(patient.toLowerCase());
    const matchesDoctor = !doctor || v.doctor.toLowerCase().includes(doctor.toLowerCase());
    const matchesDept = !department || v.department.toLowerCase().includes(department.toLowerCase());
    const matchesStatus = !status || v.status === status;
    const matchesPayment = !paymentStatus || v.paymentStatus === paymentStatus;
    const matchesDate = (!fromDate || visitDate >= fromDate) && (!toDate || visitDate <= toDate);
    return matchesPatient && matchesDoctor && matchesDept && matchesStatus && matchesPayment && matchesDate;
  });
};
