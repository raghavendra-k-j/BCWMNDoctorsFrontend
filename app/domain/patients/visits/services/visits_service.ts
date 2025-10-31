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
  {
    id: 4,
    patient: "Maria Lopez",
    doctor: "Dr. Chen",
    department: "Pediatrics",
    date: "2025-10-22",
    time: "02:00 PM - 02:30 PM",
    diagnosis: "Fever",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 5,
    patient: "Robert Brown",
    doctor: "Dr. Johnson",
    department: "Orthopedics",
    date: "2025-10-23",
    time: "03:00 PM - 03:45 PM",
    diagnosis: "Knee Pain",
    status: "Ongoing",
    paymentStatus: "Pending",
  },
  {
    id: 6,
    patient: "Sophia Turner",
    doctor: "Dr. Kim",
    department: "ENT",
    date: "2025-10-24",
    time: "09:00 AM - 09:30 AM",
    diagnosis: "Ear Infection",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 7,
    patient: "Liam Wilson",
    doctor: "Dr. Patel",
    department: "Cardiology",
    date: "2025-10-25",
    time: "01:00 PM - 01:30 PM",
    diagnosis: "High Blood Pressure",
    status: "Ongoing",
    paymentStatus: "Pending",
  },
  {
    id: 8,
    patient: "Emma Davis",
    doctor: "Dr. Thomas",
    department: "Gynecology",
    date: "2025-10-26",
    time: "10:15 AM - 10:45 AM",
    diagnosis: "Routine Check-up",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 9,
    patient: "Noah Johnson",
    doctor: "Dr. Lee",
    department: "Neurology",
    date: "2025-10-27",
    time: "11:00 AM - 11:30 AM",
    diagnosis: "Headache",
    status: "Cancelled",
    paymentStatus: "Paid",
  },
  {
    id: 10,
    patient: "Olivia White",
    doctor: "Dr. Green",
    department: "Oncology",
    date: "2025-10-28",
    time: "12:00 PM - 12:45 PM",
    diagnosis: "Follow-up",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 11,
    patient: "Ethan Martin",
    doctor: "Dr. Kim",
    department: "ENT",
    date: "2025-10-29",
    time: "09:30 AM - 10:00 AM",
    diagnosis: "Sinus Infection",
    status: "Ongoing",
    paymentStatus: "Pending",
  },
  {
    id: 12,
    patient: "Ava Garcia",
    doctor: "Dr. Johnson",
    department: "Orthopedics",
    date: "2025-10-30",
    time: "03:15 PM - 03:45 PM",
    diagnosis: "Fracture Check-up",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 13,
    patient: "William Moore",
    doctor: "Dr. Anita",
    department: "Dermatology",
    date: "2025-11-01",
    time: "10:45 AM - 11:15 AM",
    diagnosis: "Eczema",
    status: "Ongoing",
    paymentStatus: "Pending",
  },
  {
    id: 14,
    patient: "Isabella Taylor",
    doctor: "Dr. Patel",
    department: "Cardiology",
    date: "2025-11-02",
    time: "08:30 AM - 09:00 AM",
    diagnosis: "Heart Palpitations",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 15,
    patient: "James Anderson",
    doctor: "Dr. Ramesh",
    department: "Neurology",
    date: "2025-11-03",
    time: "01:45 PM - 02:15 PM",
    diagnosis: "Dizziness",
    status: "Cancelled",
    paymentStatus: "Paid",
  },
  {
    id: 16,
    patient: "Mia Thomas",
    doctor: "Dr. Smith",
    department: "Cardiology",
    date: "2025-11-04",
    time: "09:15 AM - 09:45 AM",
    diagnosis: "Arrhythmia",
    status: "Ongoing",
    paymentStatus: "Pending",
  },
  {
    id: 17,
    patient: "Alexander Scott",
    doctor: "Dr. Chen",
    department: "Pediatrics",
    date: "2025-11-05",
    time: "02:15 PM - 02:45 PM",
    diagnosis: "Cold and Cough",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 18,
    patient: "Charlotte Lewis",
    doctor: "Dr. Green",
    department: "Oncology",
    date: "2025-11-06",
    time: "03:00 PM - 03:45 PM",
    diagnosis: "Chemotherapy Follow-up",
    status: "Ongoing",
    paymentStatus: "Pending",
  },
  {
    id: 19,
    patient: "Benjamin Young",
    doctor: "Dr. Thomas",
    department: "Gynecology",
    date: "2025-11-07",
    time: "11:15 AM - 11:45 AM",
    diagnosis: "Fertility Consultation",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 20,
    patient: "Amelia Hernandez",
    doctor: "Dr. Anita",
    department: "Dermatology",
    date: "2025-11-08",
    time: "10:00 AM - 10:30 AM",
    diagnosis: "Acne Treatment",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 21,
    patient: "Daniel Hall",
    doctor: "Dr. Patel",
    department: "Cardiology",
    date: "2025-11-09",
    time: "09:30 AM - 10:00 AM",
    diagnosis: "Blood Pressure Check",
    status: "Ongoing",
    paymentStatus: "Pending",
  },
  {
    id: 22,
    patient: "Harper Allen",
    doctor: "Dr. Johnson",
    department: "Orthopedics",
    date: "2025-11-10",
    time: "01:00 PM - 01:45 PM",
    diagnosis: "Shoulder Pain",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 23,
    patient: "Lucas Wright",
    doctor: "Dr. Kim",
    department: "ENT",
    date: "2025-11-11",
    time: "08:45 AM - 09:15 AM",
    diagnosis: "Tonsillitis",
    status: "Cancelled",
    paymentStatus: "Paid",
  },
  {
    id: 24,
    patient: "Evelyn King",
    doctor: "Dr. Green",
    department: "Oncology",
    date: "2025-11-12",
    time: "03:30 PM - 04:00 PM",
    diagnosis: "Cancer Screening",
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: 25,
    patient: "Michael Adams",
    doctor: "Dr. Chen",
    department: "Pediatrics",
    date: "2025-11-13",
    time: "09:00 AM - 09:30 AM",
    diagnosis: "Allergy Check-up",
    status: "Ongoing",
    paymentStatus: "Pending",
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

    const matchesDate =
      (!fromDate || visitDate >= fromDate) &&
      (!toDate || visitDate <= toDate);

    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });
};
