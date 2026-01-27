export type FacilityListItem = {
  branchId: number;
  facilityId: number;
  branchName: string;
  branchType: string;
  branchLogo: string | null;
  branchAddressLine1: string;
  branchAddressLandmark: string;
  branchCity: string;
  branchState: string;
  branchPincode: string;
  branchCountry: string;
  branchContactNumber: string;
  branchWebsite: string;
  branchEmail: string;
  branchIsActive: boolean;
  branchInactivatedAt: string | null;
  branchInactiveReason: string | null;
};
