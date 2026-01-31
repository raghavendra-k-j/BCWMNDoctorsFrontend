import { makeObservable, observable, action, runInAction } from "mobx";
import type { Branch } from "@/domain/branch-management/models/branch";
import { getBranchOptions } from "@/domain/patientmgmt/services/patients-service";

export class GynacBranchStore {
    branchOptions: Branch[] = [];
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
            console.error("Failed to load branch options:", error);
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }
}
