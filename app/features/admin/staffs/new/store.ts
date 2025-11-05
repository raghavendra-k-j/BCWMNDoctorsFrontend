import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import type { NavigateFunction } from "react-router";
import type { UpsertUserStore } from "../../upsert-user/store";
import { adminStaffsListRoute } from "@/features/shared/routes/admin-routes";

type AdminNewUserStoreParams = {
    navigate: NavigateFunction;
    upsertFormStore: UpsertUserStore;
}

export class AdminNewUserStore {
    navigate: NavigateFunction;
    upsertFormStore: UpsertUserStore;

    constructor({ navigate, upsertFormStore }: AdminNewUserStoreParams) {
        this.upsertFormStore = upsertFormStore;
        this.navigate = navigate;
    }

    async save() {
        const userId = await this.upsertFormStore.saveUserDetails();
        if (userId) {
            this.navigate(replaceRouteParams(adminStaffsListRoute, { userId: userId.toString() }));
        }
    }
}