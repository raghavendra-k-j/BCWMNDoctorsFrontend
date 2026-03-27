import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
import { PatientOverviewTimeLineListItem,
    PatientOverviewVisitRiskListItem,
    PatientAncSummaryListItem,
    PatientTimelineListItem} from "../models/patient-overview-model";

// -----------------------------
// Request / Response Interfaces
// -----------------------------
export interface QueryPatientsReq {
  page: number;
  pageSize: number;
  searchQuery?: string;
}

export class QueryPatientsRes {
  items: PatientOverviewTimeLineListItem[];
  pageInfo: PageInfo;

  constructor(props: { items: PatientOverviewTimeLineListItem[]; pageInfo: PageInfo }) {
    this.items = props.items;
    this.pageInfo = props.pageInfo;
  }
}

// -----------------------------
// Mock Data
// -----------------------------
const patientTimelineData: PatientOverviewTimeLineListItem[] = [
  new PatientOverviewTimeLineListItem({
    date: "2025-10-01",
    ga: "20w",
    weight: 60,
    bp: 120,
    pulse: "80",
    sfh: "18",
  }),
  new PatientOverviewTimeLineListItem({
    date: "2025-10-15",
    ga: "22w",
    weight: 62,
    bp: 118,
    pulse: "82",
    sfh: "19",
  }),
];

const patientVisitRiskData: PatientOverviewVisitRiskListItem[] = [
  new PatientOverviewVisitRiskListItem({
    date: "2025-10-01",
    risk: "Low",
    plan: "Regular follow-up",
    details: "No complications",
  }),
  new PatientOverviewVisitRiskListItem({
    date: "2025-10-15",
    risk: "Medium",
    plan: "Extra monitoring",
    details: "Mild swelling observed",
  }),
];

const patientAncSummaryData: PatientAncSummaryListItem[] = [
  new PatientAncSummaryListItem({
    date: "2025-10-01",
    type: "Checkup",
    weight: "60",
    bp: "120/80",
    pulse: "80",
    sfh: "18",
    complaintsbypatient: "None",
    risksnoted: "Low",
  }),
  new PatientAncSummaryListItem({
    date: "2025-10-15",
    type: "Checkup",
    weight: "62",
    bp: "118/78",
    pulse: "82",
    sfh: "19",
    complaintsbypatient: "Mild swelling",
    risksnoted: "Medium",
  }),
];

const patientTimelineDataItems: PatientTimelineListItem[] = [
  new PatientTimelineListItem({
    date: "2025-10-01",
    age: "25",
    weight: "60",
    bp: "120/80",
    pulse: "80",
    sfh: "18",
    risksnoted: "Low",
  }),
  new PatientTimelineListItem({
    date: "2025-10-15",
    age: "26",
    weight: "62",
    bp: "118/78",
    pulse: "82",
    sfh: "19",
    risksnoted: "Medium",
  }),
];


// -----------------------------
// Query Patients
// -----------------------------
        export async function queryPatients(
  req: QueryPatientsReq
): Promise<ResEither<AppError, QueryPatientsRes>> {
  try {
    await new Promise((resolve) => setTimeout(resolve, 500));

    let filtered = patientTimelineData;
    if (req.searchQuery) {
      const query = req.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) => p.ga?.toLowerCase().includes(query) || p.date?.toLowerCase().includes(query)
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

