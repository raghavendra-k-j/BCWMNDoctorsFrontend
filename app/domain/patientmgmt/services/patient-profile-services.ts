import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "@/domain/common/models/page-info";
import type { PatientProfileNumber } from "../models/patient-profile-model";
import { PatientProfileListItem } from "../models/patient-profile-model";
import { PatientProfileDetail } from "../models/patient-profile-details";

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
    id: 1 as PatientProfileNumber,
    name: "Sita Devi",
    phonePrimary: "9876543210",
    phoneSecondary: "9123456789",
    whatsappNumber: "9876543210",
    email: "sita.devi@example.com",
    dob: "1997-05-14",
    age: "28",
    height: "160",
    weight: "58",
    occupation: "Homemaker",

    addressLine1: "12, MG Road",
    addressLine2: "Indiranagar",
    city: "Bangalore",
    pincode: "560038",
    state: "Karnataka",
    country: "India",

    hospitalName: "Sunrise Hospital",
    bloodGroup: "A+",
    consultingIncharge: "Dr. Meena Patel",
    menstrualCycle: "Regular",
    pregnancyStatus: "Pregnant",

    allergies: "None",
    risks: "Low",
    planOfManagement: "Routine ANC checkups every 4 weeks",
    comments: "Healthy pregnancy, no complications so far",

    profilePic: "/images/patient1.jpg",
  }),

  new PatientProfileListItem({
    id: 2 as PatientProfileNumber,
    name: "Radha Sharma",
    phonePrimary: "9998887777",
    phoneSecondary: "9988776655",
    whatsappNumber: "9998887777",
    email: "radha.sharma@example.com",
    dob: "1993-09-21",
    age: "32",
    height: "158",
    weight: "60",
    occupation: "Teacher",

    addressLine1: "45, Linking Road",
    addressLine2: "Bandra West",
    city: "Mumbai",
    pincode: "400050",
    state: "Maharashtra",
    country: "India",

    hospitalName: "Lotus Women’s Care",
    bloodGroup: "B+",
    consultingIncharge: "Dr. Sneha Kapoor",
    menstrualCycle: "Irregular",
    pregnancyStatus: "Postpartum",

    allergies: "Penicillin",
    risks: "Moderate",
    planOfManagement: "Follow-up every 2 weeks for BP monitoring",
    comments: "Recovering well after C-section",

    profilePic: "/images/patient2.jpg",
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
    return ResEither.error(toAppError(error));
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
    return ResEither.error(toAppError(error));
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
    return ResEither.error(toAppError(error));
  }
}
