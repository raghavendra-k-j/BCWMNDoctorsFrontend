import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
import { PatientMedicalListItem } from "../models/patient-medical-model";

// -----------------------------
// Request / Response Interfaces
// -----------------------------
export interface QueryPatientsReq {
  page: number;
  pageSize: number;
  searchQuery?: string;
}

export class QueryPatientsRes {
  items: PatientMedicalListItem[];
  pageInfo: PageInfo;

  constructor(props: { items: PatientMedicalListItem[]; pageInfo: PageInfo }) {
    this.items = props.items;
    this.pageInfo = props.pageInfo;
  }
}

// -----------------------------
// Mock Data
// -----------------------------
const SAMPLE_PATIENTS: PatientMedicalListItem[] = [
  new PatientMedicalListItem({
    pasthistory: "Hypertension",
    personalhistory: "Non-smoker",
    familyhistory: "Diabetes in father",
    presentmedication: "Metformin",
  }),
  new PatientMedicalListItem({
    pasthistory: "Asthma",
    personalhistory: "Occasional drinker",
    familyhistory: "Heart disease in mother",
    presentmedication: "Inhaler",
  }),
];

// -----------------------------
// Query Patients
// -----------------------------
export async function queryPatients(
  req: QueryPatientsReq
): Promise<ResEither<AppError, QueryPatientsRes>> {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    let filtered = SAMPLE_PATIENTS;
    if (req.searchQuery) {
      const query = req.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.pasthistory?.toLowerCase().includes(query) 
      );
    }

    const totalItems = filtered.length;
    const startIndex = (req.page - 1) * req.pageSize;
    const endIndex = startIndex + req.pageSize;
    const items = filtered.slice(startIndex, endIndex);

    const pageInfo = new PageInfo({
      totalItems,
      pageSize: req.pageSize,
      currentPage: req.page,
    });

    return ResEither.data(new QueryPatientsRes({ items, pageInfo }));
  } catch (error) {
    return ResEither.error(toAppError(error));
  }
}
