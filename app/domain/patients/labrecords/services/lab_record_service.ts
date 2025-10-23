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

// Filter lab records with single text search and payment filter
export const filterLabRecords = (
  records: LabRecord[],
  filters: {
    searchText?: string;
    paymentStatus?: string;
    fromDate?: Date | null;
    toDate?: Date | null;
  }
): LabRecord[] => {
  const { searchText, paymentStatus, fromDate, toDate } = filters;

  return records.filter((record) => {
    const recordDate = new Date(record.testDate);

    // Single text search across testName, conductedBy, suggestedBy
    const matchesSearch =
      !searchText ||
      record.testName.toLowerCase().includes(searchText.toLowerCase()) ||
      record.conductedBy.toLowerCase().includes(searchText.toLowerCase()) ||
      record.suggestedBy.toLowerCase().includes(searchText.toLowerCase());

    // Payment filter (empty string or null => match all)
    const matchesPayment =
      !paymentStatus || (record.paymentStatus ? record.paymentStatus === paymentStatus : false);

    const matchesDate =
      (!fromDate || recordDate >= fromDate) && (!toDate || recordDate <= toDate);

    return matchesSearch && matchesPayment && matchesDate;
  });
};
