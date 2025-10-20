// domain/patients/visits/models/visit_model.ts

export interface Visit {
  id: number;
  patient: string;
  doctor: string;
  department: string;
  date: string;
  time: string;
  diagnosis: string;
  status: "Completed" | "Ongoing" | "Cancelled";
  paymentStatus: "Paid" | "Pending";
}
