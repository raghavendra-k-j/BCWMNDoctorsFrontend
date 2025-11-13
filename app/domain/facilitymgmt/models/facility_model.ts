import type { FacilityId } from "@/domain/common/types/facility-id";
import type { StaffId } from "@/domain/common/types/staff-id";
import type { JsonObject } from "@/core/types/json";

export type FacilityListItemProps = {
  id: FacilityId;
  facilityId: FacilityId;
  facility_name: string;
  address_line1: string;
  address_landmark: string;
  city: string;
  state: string;
  pincode: number;
  country: string;
  contact_number: number;
  email: string;
  website: string;
  activatedAt: Date;
  inactivatedAt: Date;
  inactive_reason: string;
  createdBy: StaffId;
  created_date: Date;
  updatedBy: StaffId;
  updated_date: Date;
};

export class FacilityListItem {
  public readonly id: FacilityId | undefined;
  public readonly facilityId: FacilityId | undefined;
  public readonly facility_name: string | undefined;
  public readonly address_line1: string | undefined;
  public readonly address_landmark: string | number | undefined;
  public readonly city!: string;
  public readonly state: string | undefined;
  public readonly pincode: number | undefined;
  public readonly country: string | undefined;
  public readonly contact_number: number | undefined;
  public readonly email: string | undefined;
  public readonly website: string | undefined;
  public readonly activatedAt: Date | undefined;
  public readonly inactivatedAt: Date | undefined;
  public readonly inactive_reason: string | undefined;
  public readonly createdBy: StaffId | undefined;
  public readonly created_date: Date | undefined;
  public readonly updatedBy: StaffId | undefined;
  public readonly updated_date: Date | undefined;

  constructor(props: FacilityListItemProps) {
    Object.assign(this, props);
  }

  static fromJson(json: JsonObject): FacilityListItem {
    return new FacilityListItem({
      id: json.id as FacilityId,
      facilityId: json.facilityId as FacilityId,
      facility_name: json.facility_name as string,
      address_line1: json.address_line1 as string,
      address_landmark: json.address_landmark as string,
      city: json.city as string,
      state: json.state as string,
      pincode: Number(json.pincode),
      country: json.country as string,
      contact_number: Number(json.contact_number),
      email: json.email as string,
      website: json.website as string,
      activatedAt: new Date(json.activatedAt as string),
      inactivatedAt: new Date(json.inactivatedAt as string),
      inactive_reason: json.inactive_reason as string,
      createdBy: json.createdBy as StaffId,
      created_date: new Date(json.created_date as string),
      updatedBy: json.updatedBy as StaffId,
      updated_date: new Date(json.updated_date as string),
    });
  }
}
