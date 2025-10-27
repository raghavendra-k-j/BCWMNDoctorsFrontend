// domain/patient/models/LabRecordModel.ts

export interface LabRecord {
  id: number;
  testName: string;
  testDate: string;
  conductedBy: string;
  suggestedBy: string;
  reportUploadedDate?: string;
  reportUrl?: string;
  paymentStatus: "Completed" | "Pending";
}
