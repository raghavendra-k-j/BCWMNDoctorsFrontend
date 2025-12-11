// domain/patient/models/lab_record_model.ts

export interface LabRecord {
  id: number;

  /** Test Info */
  reportType: string;              // NEW
  reportName: string;              // NEW
  reportUrl: string;               // NEW

  reportDoneAt: string;            // NEW (ISO date)
  reportDoneFacilityName: string;  // NEW
  reportDoneLocation: "Internal" | "External"; // NEW

  
}
