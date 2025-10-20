export interface Appointment {
  id: number;
  doctor: string;
  visitType: string;
  date: string;
  time: string;
  status: "Confirmed" | "Rescheduled" | "Cancelled";
  paymentStatus: "Completed" | "Pending";
}
