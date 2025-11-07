import { adminStaffsListRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import type { NavigateFunction } from "react-router";
import type { StaffUpsertStore } from "../upsert-staff/store";

type AdminNewUserStoreParams = {
    navigate: NavigateFunction;
    upsertStaffStore: StaffUpsertStore;
}

export class AdminNewStaffStore {
    navigate: NavigateFunction;
    upsertStaffStore: StaffUpsertStore;

    constructor({ navigate, upsertStaffStore }: AdminNewUserStoreParams) {
        this.upsertStaffStore = upsertStaffStore;
        this.navigate = navigate;
    }

    async save() {
        const staffId = await this.upsertStaffStore.saveUserDetails();
        if (staffId) {
            this.navigate(replaceRouteParams(adminStaffsListRoute, { staffId: staffId.toString() }));
        }
    }
}