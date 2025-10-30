import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
// import { api } from "@/infra/api/api";
import type { PatientProfileNumber } from "../models/patient-profile-model";
import { PatientProfileListItem } from "../models/patient-profile-model";
import { PatientProfileDetail } from "../models/PatientProfileDetail";

// -----------------------------
// Request / Response Interfaces
// -----------------------------
export interface QueryPatientsReq {
  page: number;
  pageSize: number;
  searchQuery?: string;
}

export class QueryPatientsRes {
  items: PatientProfileListItem[];
  pageInfo: PageInfo;

  constructor(props: { items: PatientProfileListItem[]; pageInfo: PageInfo }) {
    this.items = props.items;
    this.pageInfo = props.pageInfo;
  }
}

// -----------------------------
// Mock Data
// -----------------------------
const SAMPLE_PATIENTS: PatientProfileListItem[] = [
  new PatientProfileListItem({
    registrationNumber: 1 as PatientProfileNumber,
    name: "Sita Devi",
    age: 28,
    husbandName: "Ram Kumar",
    phone: 9876543210,
    address: "Bangalore, Karnataka",
    lmp: new Date(),
    edd: new Date(),
    scanEdd: new Date(),
    gestationalAge: 20,
    bloodGroup: "A+",
    menstrualCycle: "Regular",
    gravida: "2",
    para: "1",
    allergies: "None",
    risks: "Low",
    comments: "Healthy pregnancy",
  }),
  new PatientProfileListItem({
    registrationNumber: 2 as PatientProfileNumber,
    name: "Radha Sharma",
    age: 32,
    husbandName: "Mohan Sharma",
    phone: 9998887777,
    address: "Mumbai, Maharashtra",
    lmp: new Date(),
    edd: new Date(),
    scanEdd: new Date(),
    gestationalAge: 18,
    bloodGroup: "B+",
    menstrualCycle: "Irregular",
    gravida: "3",
    para: "2",
    allergies: "Penicillin",
    risks: "Moderate",
    comments: "Requires regular monitoring",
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
      filtered = filtered.filter((p) => p.name?.toLowerCase().includes(query));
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
    return ResEither.error(AppError.fromAny(error));
  }
}

// -----------------------------
// Create / Update Patient
// -----------------------------
export async function createPatient(): Promise<
  ResEither<AppError, PatientProfileNumber>
> {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return ResEither.data(999 as PatientProfileNumber);
}

export async function updatePatient(): Promise<ResEither<AppError, void>> {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return ResEither.data(undefined);
}

// -----------------------------
// Get Patient Profile Detail
// -----------------------------
export async function getPatientProfileDetailById(req: {
  patientProfileNumber: PatientProfileNumber;
}): Promise<ResEither<AppError, PatientProfileDetail>> {
  try {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const detail = new PatientProfileDetail({
      name: "Sita Devi",
    });

    return ResEither.data(detail);
  } catch (error) {
    return ResEither.error(AppError.fromAny(error));
  }
}

// -----------------------------
// Upload Patient Profile Photo
// -----------------------------
const patientPhotos = new Map<PatientProfileNumber, string>();

export interface UploadProfilePhotoReq {
  patientProfileNumber: PatientProfileNumber;
  photoBlob: Blob;
}

export async function uploadPatientProfilePhoto(
  req: UploadProfilePhotoReq
): Promise<ResEither<AppError, string>> {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(req.photoBlob);
    });

    patientPhotos.set(req.patientProfileNumber, dataUrl);
    return ResEither.data(dataUrl);
  } catch (error) {
    return ResEither.error(AppError.fromAny(error));
  }
}
