import { makeObservable, observable, action, runInAction } from "mobx";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import { getBranchOptions } from "@/domain/patientmgmt/services/patients-service";
import { logger } from "@/core/utils/logger";

export class GynacBranchStore {
    branchOptions: BranchListItem[] = [];
    isLoading = false;

    constructor() {
        makeObservable(this, {
            branchOptions: observable,
            isLoading: observable,
            loadBranchOptions: action,
        });
    }

    async loadBranchOptions() {
        this.isLoading = true;
        try {
            const result = await getBranchOptions();
            if (result.isData()) {
                runInAction(() => {
                    this.branchOptions = result.getData();
                });
            }
        } catch (error) {
            logger.error("Failed to load branch options:", error);
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }
}
