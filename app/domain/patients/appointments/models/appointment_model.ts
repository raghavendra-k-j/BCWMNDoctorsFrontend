export interface Appointment {
  id: number;
  doctor: string;
  visitType: string;
  date: string;
  time: string;
  status: "CONFIRMED" | "RESHEDULED" | "CANCELLED";
  paymentStatus: "SUCCESS" | "FAILED" | "INITIATED" | "PROCESSING" | "CANCELLED";
}
