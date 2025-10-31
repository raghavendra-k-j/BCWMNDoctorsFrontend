import type { LabRecord } from "../models/lab_record_model";

/* ----------------------------- Dummy Data ----------------------------- */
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
  {
    id: 4,
    testName: "Liver Function Test",
    testDate: "2025-09-15",
    conductedBy: "Lab Technician Rohit",
    suggestedBy: "Dr. Sneha",
    reportUploadedDate: "2025-09-16",
    reportUrl: "/sample-reports/lft.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 5,
    testName: "Kidney Function Test",
    testDate: "2025-09-20",
    conductedBy: "Lab Technician Meena",
    suggestedBy: "Dr. Anil",
    paymentStatus: "Pending",
  },
  {
    id: 6,
    testName: "ECG",
    testDate: "2025-09-25",
    conductedBy: "Lab Technician Arjun",
    suggestedBy: "Dr. Ramesh",
    reportUploadedDate: "2025-09-26",
    reportUrl: "/sample-reports/ecg.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 7,
    testName: "MRI Brain",
    testDate: "2025-09-22",
    conductedBy: "Lab Technician Anita",
    suggestedBy: "Dr. Priya",
    paymentStatus: "Completed",
  },
  {
    id: 8,
    testName: "CT Abdomen",
    testDate: "2025-09-10",
    conductedBy: "Lab Technician Kiran",
    suggestedBy: "Dr. Sunil",
    reportUploadedDate: "2025-09-11",
    reportUrl: "/sample-reports/ct-abdomen.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 9,
    testName: "Blood Sugar Test",
    testDate: "2025-09-05",
    conductedBy: "Lab Technician Meena",
    suggestedBy: "Dr. Sneha",
    paymentStatus: "Pending",
  },
  {
    id: 10,
    testName: "Thyroid Profile",
    testDate: "2025-09-08",
    conductedBy: "Lab Technician Rohit",
    suggestedBy: "Dr. Ramesh",
    reportUploadedDate: "2025-09-09",
    reportUrl: "/sample-reports/thyroid.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 11,
    testName: "CBC Test",
    testDate: "2025-10-05",
    conductedBy: "Lab Technician Kiran",
    suggestedBy: "Dr. Priya",
    paymentStatus: "Completed",
  },
  {
    id: 12,
    testName: "Vitamin D Test",
    testDate: "2025-10-07",
    conductedBy: "Lab Technician Meena",
    suggestedBy: "Dr. Anil",
    reportUploadedDate: "2025-10-08",
    reportUrl: "/sample-reports/vitamin-d.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 13,
    testName: "Lipid Profile",
    testDate: "2025-09-30",
    conductedBy: "Lab Technician Arjun",
    suggestedBy: "Dr. Sneha",
    paymentStatus: "Pending",
  },
  {
    id: 14,
    testName: "HbA1c Test",
    testDate: "2025-10-03",
    conductedBy: "Lab Technician Anita",
    suggestedBy: "Dr. Ramesh",
    paymentStatus: "Completed",
  },
  {
    id: 15,
    testName: "Urine Culture",
    testDate: "2025-09-29",
    conductedBy: "Lab Technician Meena",
    suggestedBy: "Dr. Sunil",
    reportUploadedDate: "2025-09-30",
    reportUrl: "/sample-reports/urine-culture.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 16,
    testName: "Echocardiogram",
    testDate: "2025-09-12",
    conductedBy: "Lab Technician Kiran",
    suggestedBy: "Dr. Priya",
    paymentStatus: "Pending",
  },
  {
    id: 17,
    testName: "Dengue Test",
    testDate: "2025-08-31",
    conductedBy: "Lab Technician Rohit",
    suggestedBy: "Dr. Sneha",
    reportUploadedDate: "2025-09-01",
    reportUrl: "/sample-reports/dengue.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 18,
    testName: "Malaria Test",
    testDate: "2025-09-03",
    conductedBy: "Lab Technician Arjun",
    suggestedBy: "Dr. Ramesh",
    paymentStatus: "Completed",
  },
  {
    id: 19,
    testName: "COVID-19 RT-PCR",
    testDate: "2025-09-06",
    conductedBy: "Lab Technician Anita",
    suggestedBy: "Dr. Sunil",
    reportUploadedDate: "2025-09-07",
    reportUrl: "/sample-reports/rtpcr.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 20,
    testName: "Allergy Panel",
    testDate: "2025-08-28",
    conductedBy: "Lab Technician Meena",
    suggestedBy: "Dr. Anil",
    paymentStatus: "Pending",
  },
  {
    id: 21,
    testName: "Stool Test",
    testDate: "2025-10-10",
    conductedBy: "Lab Technician Kiran",
    suggestedBy: "Dr. Priya",
    paymentStatus: "Completed",
  },
  {
    id: 22,
    testName: "PSA Test",
    testDate: "2025-10-12",
    conductedBy: "Lab Technician Rohit",
    suggestedBy: "Dr. Sneha",
    reportUploadedDate: "2025-10-13",
    reportUrl: "/sample-reports/psa.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 23,
    testName: "Calcium Test",
    testDate: "2025-10-15",
    conductedBy: "Lab Technician Arjun",
    suggestedBy: "Dr. Ramesh",
    paymentStatus: "Pending",
  },
  {
    id: 24,
    testName: "Iron Profile",
    testDate: "2025-10-18",
    conductedBy: "Lab Technician Meena",
    suggestedBy: "Dr. Sunil",
    reportUploadedDate: "2025-10-19",
    reportUrl: "/sample-reports/iron.pdf",
    paymentStatus: "Completed",
  },
  {
    id: 25,
    testName: "Vitamin B12 Test",
    testDate: "2025-10-20",
    conductedBy: "Lab Technician Anita",
    suggestedBy: "Dr. Priya",
    paymentStatus: "Completed",
  },
];

/* ----------------------------- API Mock ----------------------------- */
export const getAllLabRecords = async (): Promise<LabRecord[]> => {
  return Promise.resolve(dummyLabRecords);
};

/* ---------------------------- Filter Logic ---------------------------- */
export const filterLabRecords = (
  records: LabRecord[],
  filters: {
    searchText?: string;
    paymentStatus?: string | string[];
    fromDate?: Date | null;
    toDate?: Date | null;
  }
): LabRecord[] => {
  const { searchText, paymentStatus, fromDate, toDate } = filters;

  return records.filter((record) => {
    const recordDate = new Date(record.testDate);

    const matchesSearch =
      !searchText ||
      record.testName.toLowerCase().includes(searchText.toLowerCase()) ||
      record.conductedBy.toLowerCase().includes(searchText.toLowerCase()) ||
      record.suggestedBy.toLowerCase().includes(searchText.toLowerCase());

    const matchesPayment =
      !paymentStatus ||
      (Array.isArray(paymentStatus)
        ? paymentStatus.length === 0
          ? true
          : paymentStatus.includes(record.paymentStatus)
        : record.paymentStatus === paymentStatus);

    const matchesDate =
      (!fromDate || recordDate >= fromDate) && (!toDate || recordDate <= toDate);

    return matchesSearch && matchesPayment && matchesDate;
  });
};
