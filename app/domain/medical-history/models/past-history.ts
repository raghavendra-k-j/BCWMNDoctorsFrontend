// domain/patients/past-history/models/past-history-model.ts

export type PastHistoryRow = {
  disease: string;
  status: "Yes" | "No";
  since: string;
  notes: string;
};
