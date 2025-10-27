import type { LabRecord } from "../models/lab_record_model";

// Dummy/mock data
const dummyLabRecords: LabRecord[] = [
  {
    id: 1,
    testName: "Blood Test",
    testDate: "2025-10-01",
    conductedBy: "Lab Technician Kiran",
    suggestedBy: "Dr. Ramesh",
    reportUploadedDate: "2025-10-02",
    reportUrl: "/sample-reports/blood-test.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 2,
    testName: "X-Ray Chest",
    testDate: "2025-09-27",
    conductedBy: "Lab Technician Anita",
    suggestedBy: "Dr. Sunil",
    paymentStatus: "Pending",
  },
  {
    id: 3,
    testName: "Urine Analysis",
    testDate: "2025-09-18",
    conductedBy: "Lab Technician Kiran",
    suggestedBy: "Dr. Priya",
    reportUploadedDate: "2025-09-19",
    reportUrl: "/sample-reports/urine-analysis.pdf",
    paymentStatus: "Completed",
  },
];

// Get all lab records (mock API)
export const getAllLabRecords = async (): Promise<LabRecord[]> => {
  return Promise.resolve(dummyLabRecords);
};

// Filter lab records
export const filterLabRecords = (
  records: LabRecord[],
  filters: {
    testName?: string;
    conductedBy?: string;
    suggestedBy?: string;
    paymentStatus?: string;
    fromDate?: Date | null;
    toDate?: Date | null;
  }
): LabRecord[] => {
  const { testName, conductedBy, suggestedBy, paymentStatus, fromDate, toDate } = filters;

  return records.filter((record) => {
    const recordDate = new Date(record.testDate);
    const matchesTestName =
      !testName || record.testName.toLowerCase().includes(testName.toLowerCase());
    const matchesConductedBy =
      !conductedBy || record.conductedBy.toLowerCase().includes(conductedBy.toLowerCase());
    const matchesSuggestedBy =
      !suggestedBy || record.suggestedBy.toLowerCase().includes(suggestedBy.toLowerCase());
    const matchesPayment =
      !paymentStatus || record.paymentStatus === paymentStatus;
    const matchesDate =
      (!fromDate || recordDate >= fromDate) && (!toDate || recordDate <= toDate);

    return matchesTestName && matchesConductedBy && matchesSuggestedBy && matchesPayment && matchesDate;
  });
};
