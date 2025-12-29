// domain/patients/past-history/services/past-history.service.ts

import type { PastHistoryRow } from "../models/past-history";

const MOCK_PAST_HISTORY_DATA: PastHistoryRow[] = [
  { disease: "Diabetes", status: "Yes", since: "2025", notes: "fefrfrtr" },
  { disease: "Hypertension", status: "No", since: "2024", notes: "" },
  { disease: "Thyroid Dysfunction", status: "No", since: "2023", notes: "" },
  { disease: "Migraine", status: "No", since: "2023", notes: "" },
  { disease: "Cardiac", status: "No", since: "2023", notes: "" },
  { disease: "Epilepsy", status: "No", since: "2023", notes: "" },
  { disease: "Asthma", status: "No", since: "2023", notes: "" },
  { disease: "TB", status: "No", since: "2024", notes: "" },
  { disease: "Blood Transfusion", status: "No", since: "2024", notes: "" },
];

export const getPastHistory = async (): Promise<PastHistoryRow[]> => {
  await new Promise((r) => setTimeout(r, 300));
  return [...MOCK_PAST_HISTORY_DATA];
};

export const updatePastHistory = async (
  data: PastHistoryRow[]
): Promise<{ success: boolean }> => {
  await new Promise((r) => setTimeout(r, 300));
  console.log("Mock update:", data);
  return { success: true };
};
