import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PageInfo } from "../../common/models/page-info";
import { api } from "@/infra/api/api";
import type { FacilityId } from "@/domain/common/types/facility-id";
import { FacilityListItem } from "../models/facility_model";
import { FacilityDetail } from "../models/facility-details";

export interface QueryFacilitiesReq {
  page: number;
  pageSize: number;
  searchQuery?: string;
}

export class QueryFacilitiesRes {
  items: FacilityListItem[];
  pageInfo: PageInfo;

  constructor(props: { items: FacilityListItem[]; pageInfo: PageInfo }) {
    this.items = props.items;
    this.pageInfo = props.pageInfo;
  }
}

// Mock data for now
const SAMPLE_FACILITIES: FacilityListItem[] = [
  new FacilityListItem({
    id: 1 as FacilityId,
    facilityId: 1 as FacilityId,
    facility_name: "Rangadore Memorial Hospital",
    address_line1: "No. 1, Gandhi Road",
    address_landmark: "Opposite Metro Station",
    city: "Nashik",
    state: "Maharashtra",
    pincode: 422001,
    country: "India",
    contact_number: 8888888888,
    email: "hemant@gmail.com",
    website: "www.rmhospital.com",
    activatedAt: new Date(),
    inactivatedAt: new Date(),
    inactive_reason: "Active",
    createdBy: 1 as FacilityId,
    created_date: new Date(),
    updatedBy: 1 as FacilityId,
    updated_date: new Date(),
  }),
  new FacilityListItem({
    id: 2 as FacilityId,
    facilityId: 2 as FacilityId,
    facility_name: "Sunshine Health Clinic",
    address_line1: "Main Street 45",
    address_landmark: "Near City Mall",
    city: "Pune",
    state: "Maharashtra",
    pincode: 411001,
    country: "India",
    contact_number: 9999999999,
    email: "info@sunshine.com",
    website: "www.sunshineclinic.com",
    activatedAt: new Date(),
    inactivatedAt: new Date(),
    inactive_reason: "Active",
    createdBy: 1 as FacilityId,
    created_date: new Date(),
    updatedBy: 1 as FacilityId,
    updated_date: new Date(),
  }),
];

export async function queryFacilities(req: QueryFacilitiesReq): Promise<ResEither<AppError, QueryFacilitiesRes>> {
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));

    let filteredFacilities = SAMPLE_FACILITIES;

    if (req.searchQuery) {
      const query = req.searchQuery.toLowerCase();
      filteredFacilities = filteredFacilities.filter(
        (facility) =>
           facility.facility_name!.toLowerCase().includes(query) ||
          facility.city!.toLowerCase().includes(query)
      );
    }

    const totalItems = filteredFacilities.length;
    const startIndex = (req.page - 1) * req.pageSize;
    const endIndex = startIndex + req.pageSize;
    const items = filteredFacilities.slice(startIndex, endIndex);

    const pageInfo = new PageInfo({
      totalItems,
      pageSize: req.pageSize,
      currentPage: req.page,
    });

    const result = new QueryFacilitiesRes({ items, pageInfo });
    return ResEither.data(result);
  } catch (error) {
    const appError = AppError.fromAny(error);
    return ResEither.error(appError);
  }
}

export async function createFacility(): Promise<ResEither<AppError, FacilityId>> {
  await new Promise(resolve => setTimeout(resolve, 1500));
  return ResEither.data(999 as FacilityId);
}

export async function updateFacility(): Promise<ResEither<AppError, void>> {
  await new Promise(resolve => setTimeout(resolve, 1500));
  return ResEither.data(undefined);
}

// ✅ Fetch Facility Details
export async function getFacilityDetailById(req: { facilityId: FacilityId }): Promise<ResEither<AppError, FacilityListItem>> {
  try {
    await new Promise(resolve => setTimeout(resolve, 500));
    const facilityDetail = new FacilityDetail({
      name: "XYZ Hospital"
    });
    return ResEither.data(facilityDetail);
  } catch (error) {
    const appError = AppError.fromAny(error);
    return ResEither.error(appError);
  }
}

// ✅ Upload Profile Photo
const facilityPhotos = new Map<FacilityId, string>();

export interface UploadProfilePhotoReq {
  facilityId: FacilityId;
  photoBlob: Blob;
}

export async function uploadProfilePhoto(req: UploadProfilePhotoReq): Promise<ResEither<AppError, string>> {
  try {
    await new Promise(resolve => setTimeout(resolve, 1500));

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(req.photoBlob);
    });

    facilityPhotos.set(req.facilityId, dataUrl);
    return ResEither.data(dataUrl);
  } catch (error) {
    const appError = AppError.fromAny(error);
    return ResEither.error(appError);
  }
}
