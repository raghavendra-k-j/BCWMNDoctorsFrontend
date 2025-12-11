import type { LabRecord } from "../models/lab_record_model";

/* ----------------------------- Dummy Data ----------------------------- */
const dummyLabRecords: LabRecord[] = [
  {
    id: 1,
    reportType: "Blood Test",
    reportName: "blood-test.pdf",
    reportUrl: "/sample-reports/blood-test.pdf",
    reportDoneAt: "2025-10-01T10:00:00Z",
    reportDoneFacilityName: "City Hospital Lab",
    reportDoneLocation: "Internal",
  
  },
  {
    id: 2,
    reportType: "X-Ray",
    reportName: "chest-xray.pdf",
    reportUrl: "/sample-reports/chest-xray.pdf",
    reportDoneAt: "2025-09-27T14:30:00Z",
    reportDoneFacilityName: "Sunrise Diagnostics",
    reportDoneLocation: "External",
    
  },
  {
    id: 3,
    reportType: "Urine Analysis",
    reportName: "urine-analysis.pdf",
    reportUrl: "/sample-reports/urine-analysis.pdf",
    reportDoneAt: "2025-09-18T09:00:00Z",
    reportDoneFacilityName: "Metro Labs",
    reportDoneLocation: "Internal",
   
  }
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
    fromDate?: Date | null;
    toDate?: Date | null;
    location?: string | string[]; // optional
  }
): LabRecord[] => {
  const { searchText, fromDate, toDate, location } = filters;

  return records.filter((record) => {
    const recordDate = new Date(record.reportDoneAt); // ⬅️ update to new field

    /* ------------------- Search Match ------------------- */
    const matchesSearch =
      !searchText ||
      record.reportType.toLowerCase().includes(searchText.toLowerCase()) ||
      record.reportName.toLowerCase().includes(searchText.toLowerCase()) ||
      record.reportDoneFacilityName
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      record.reportDoneLocation.toLowerCase().includes(searchText.toLowerCase());

    /* ------------------- Location Filter ------------------- */
    const matchesLocation =
      !location ||
      (Array.isArray(location)
        ? location.length === 0
          ? true
          : location.includes(record.reportDoneLocation)
        : record.reportDoneLocation === location);

    /* ------------------- Date Filter ------------------- */
    const matchesDate =
      (!fromDate || recordDate >= fromDate) &&
      (!toDate || recordDate <= toDate);

    return matchesSearch && matchesLocation && matchesDate;
  });
};

