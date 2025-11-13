import type { Appointment } from "../models/appointment_model";

const dummyAppointments: Appointment[] = [
  { id: 1, doctor: "Dr. Ramesh", visitType: "General Checkup", date: "2025-10-22", time: "10:30 AM - 11:00 AM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 2, doctor: "Dr. Anita", visitType: "Dermatology", date: "2025-10-18", time: "02:00 PM - 02:30 PM", status: "Cancelled", paymentStatus: "Pending" },
  { id: 3, doctor: "Dr. Sunil", visitType: "Cardiology", date: "2025-10-15", time: "11:15 AM - 11:45 AM", status: "Rescheduled", paymentStatus: "Completed" },
  { id: 4, doctor: "Dr. Meena", visitType: "Pediatrics", date: "2025-10-10", time: "09:30 AM - 10:00 AM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 5, doctor: "Dr. Ajay", visitType: "Neurology", date: "2025-10-25", time: "03:00 PM - 03:30 PM", status: "Confirmed", paymentStatus: "Pending" },
  { id: 6, doctor: "Dr. Priya", visitType: "ENT", date: "2025-09-29", time: "01:00 PM - 01:30 PM", status: "Cancelled", paymentStatus: "Completed" },
  { id: 7, doctor: "Dr. Raj", visitType: "Orthopedics", date: "2025-10-02", time: "04:00 PM - 04:30 PM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 8, doctor: "Dr. Sneha", visitType: "Gynaecology", date: "2025-09-20", time: "12:00 PM - 12:30 PM", status: "Confirmed", paymentStatus: "Pending" },
  { id: 9, doctor: "Dr. Kiran", visitType: "Cardiology", date: "2025-10-05", time: "10:00 AM - 10:30 AM", status: "Rescheduled", paymentStatus: "Completed" },
  { id: 10, doctor: "Dr. Nisha", visitType: "General Checkup", date: "2025-10-28", time: "11:00 AM - 11:30 AM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 11, doctor: "Dr. Rakesh", visitType: "Dermatology", date: "2025-10-30", time: "05:00 PM - 05:30 PM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 12, doctor: "Dr. Ritu", visitType: "ENT", date: "2025-10-12", time: "09:00 AM - 09:30 AM", status: "Cancelled", paymentStatus: "Pending" },
  { id: 13, doctor: "Dr. Neeraj", visitType: "Cardiology", date: "2025-10-14", time: "03:15 PM - 03:45 PM", status: "Rescheduled", paymentStatus: "Completed" },
  { id: 14, doctor: "Dr. Suresh", visitType: "Orthopedics", date: "2025-09-18", time: "04:30 PM - 05:00 PM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 15, doctor: "Dr. Manisha", visitType: "Pediatrics", date: "2025-09-24", time: "02:45 PM - 03:15 PM", status: "Cancelled", paymentStatus: "Pending" },
  { id: 16, doctor: "Dr. Aditya", visitType: "Neurology", date: "2025-10-04", time: "01:30 PM - 02:00 PM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 17, doctor: "Dr. Varsha", visitType: "Dermatology", date: "2025-10-26", time: "02:15 PM - 02:45 PM", status: "Confirmed", paymentStatus: "Pending" },
  { id: 18, doctor: "Dr. Arjun", visitType: "General Checkup", date: "2025-09-15", time: "10:00 AM - 10:30 AM", status: "Cancelled", paymentStatus: "Pending" },
  { id: 19, doctor: "Dr. Kavita", visitType: "Cardiology", date: "2025-10-01", time: "11:30 AM - 12:00 PM", status: "Rescheduled", paymentStatus: "Completed" },
  { id: 20, doctor: "Dr. Nitin", visitType: "Orthopedics", date: "2025-10-19", time: "03:45 PM - 04:15 PM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 21, doctor: "Dr. Rekha", visitType: "ENT", date: "2025-09-21", time: "12:15 PM - 12:45 PM", status: "Cancelled", paymentStatus: "Pending" },
  { id: 22, doctor: "Dr. Deepak", visitType: "Neurology", date: "2025-10-08", time: "09:45 AM - 10:15 AM", status: "Confirmed", paymentStatus: "Completed" },
  { id: 23, doctor: "Dr. Jaya", visitType: "Gynaecology", date: "2025-09-30", time: "02:00 PM - 02:30 PM", status: "Rescheduled", paymentStatus: "Completed" },
  { id: 24, doctor: "Dr. Pooja", visitType: "Dermatology", date: "2025-10-20", time: "04:30 PM - 05:00 PM", status: "Confirmed", paymentStatus: "Pending" },
  { id: 25, doctor: "Dr. Vinod", visitType: "Cardiology", date: "2025-10-29", time: "10:30 AM - 11:00 AM", status: "Confirmed", paymentStatus: "Completed" },
];

// ✅ Dummy database for uploaded reports
export interface UploadedReport {
  id: number;
  appointmentId: number;
  reportType: string;
  fileName: string;
  uploadedAt: string;
}

const uploadedReportsDB: UploadedReport[] = [];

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

    const matchesSearch =
      !searchText ||
      appointment.doctor.toLowerCase().includes(searchText.toLowerCase()) ||
      appointment.visitType.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus =
      !status ||
      (Array.isArray(status)
        ? status.length === 0 || status.includes(appointment.status)
        : appointment.status === status);

    const matchesPayment =
      !paymentStatus ||
      (Array.isArray(paymentStatus)
        ? paymentStatus.length === 0 ||
          paymentStatus.includes(appointment.paymentStatus)
        : appointment.paymentStatus === paymentStatus);

    let matchesDate = true;
    if (fromDate) matchesDate = matchesDate && appointmentDate >= fromDate;
    if (toDate) {
      const endOfDay = new Date(toDate);
      endOfDay.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && appointmentDate <= endOfDay;
    }

    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });
};

// ✅ Dummy endpoint to simulate uploading report to DB
export const uploadAppointmentReport = async (params: {
  appointmentId: number;
  reportType: string;
  file: File;
}): Promise<UploadedReport> => {
  console.log("Simulating API upload...");
  await new Promise((res) => setTimeout(res, 1000));

  const newReport: UploadedReport = {
    id: uploadedReportsDB.length + 1,
    appointmentId: params.appointmentId,
    reportType: params.reportType,
    fileName: params.file.name,
    uploadedAt: new Date().toISOString(),
  };

  uploadedReportsDB.push(newReport);
  console.log("✅ Report saved to dummy DB:", newReport);

  return Promise.resolve(newReport);
};

// ✅ Optional: view uploaded reports
export const getUploadedReports = async (): Promise<UploadedReport[]> => {
  return Promise.resolve(uploadedReportsDB);
};
