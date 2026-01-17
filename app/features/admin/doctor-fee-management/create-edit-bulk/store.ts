import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { DataState } from "@/ui/utils/data-state";
import { getApptTypes } from "@/domain/common/services/master-data-service";
import type { ApptType } from "@/domain/common/models/appt-type";
import { getBranchOptions } from "@/domain/patientmgmt/services/patients-service";
import { queryStaff } from "@/domain/usermgmt/services/staffs-service";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { ActiveStatus } from "@/domain/facilitymgmt/models/active-inactivestatus";
import { errorToast, loadingToast, successToast } from "@/ui/components/toast";
import type { TFunction } from "i18next";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { reaction } from "mobx";

import { ConsultationMode } from "@/domain/common/models/consulation-mode";

export class DoctorFeeBulkStore {
    t: TFunction;

    // Data
    branchOptions: string[] = [];
    doctorOptions: StaffListItem[] = [];
    feeTypeOptions: ApptType[] = [];
    // fee matrix keyed by apptTypeId -> { online, offline }
    feeMatrix: Record<string, { online: number; offline: number }> = {};
    consultationModeOptions = ConsultationMode.list;
    applyToOptions = [
        { label: "All Doctors", value: "all" },
        { label: "Selected Doctors", value: "selected" },
    ];

    // State
    initDataState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();

    // Form
    form = new FieldsController();

    branch!: FieldState<string | null>;
    applyTo!: FieldState<string>;
    selectedDoctors!: FieldState<string[]>;
    consultationMode!: FieldState<string[]>;
    feeType!: FieldState<ApptType | null>;
    minAmount!: FieldState<string>;
    maxAmount!: FieldState<string>;

    constructor(t: TFunction) {
        this.t = t;

        makeObservable(this, {
            branchOptions: observable,
            doctorOptions: observable,
            feeTypeOptions: observable,
            feeMatrix: observable,
            initDataState: observable.ref,
            saveState: observable.ref,
            loadInitData: action,
            loadDoctorsByBranch: action,
            updateFee: action,
        });

        this.initFields();

        reaction(
            () => this.branch.value,
            (branch) => {
                if (branch) {
                    this.loadDoctorsByBranch(branch);
                } else {
                    runInAction(() => {
                        this.doctorOptions = [];
                    });
                }
                this.selectedDoctors.set([]);
            }
        );
    }

    initFields() {
        this.branch = this.form.field<string | null>("branch", "", {
            validator: (val) => (!val ? "Branch is required" : null),
        });

        // Removed onValueChanged as it's replaced by MobX reaction in constructor
        // this.branch.onValueChanged((branch) => {
        //     if (branch) {
        //         this.loadDoctorsByBranch(branch);
        //     } else {
        //         runInAction(() => {
        //             this.doctorOptions = [];
        //         });
        //     }
        //     this.selectedDoctors.set([]);
        // });

        this.applyTo = this.form.field<string>("applyTo", "all");

        this.selectedDoctors = this.form.field<string[]>("selectedDoctors", [], {
            validator: (val) => (this.applyTo.value === "selected" && val.length === 0 ? "At least one doctor must be selected" : null),
        });

        this.consultationMode = this.form.field<string[]>("consultationMode", [], {
            validator: (val) => (val.length === 0 ? "Consultation mode is required" : null),
        });

        this.feeType = this.form.field<ApptType | null>("feeType", null, {
            validator: (val) => (!val ? "Fee type is required" : null),
        });

        this.minAmount = this.form.field<string>("minAmount", "", {
            validator: (val) => {
                if (!val) return "Min amount is required";
                const num = parseFloat(val);
                if (isNaN(num) || num < 0) return "Valid min amount is required";
                return null;
            },
        });

        this.maxAmount = this.form.field<string>("maxAmount", "", {
            validator: (val) => {
                if (!val) return "Max amount is required";
                const num = parseFloat(val);
                if (isNaN(num) || num < 0) return "Valid max amount is required";
                const min = parseFloat(this.minAmount.value);
                if (!isNaN(min) && num < min) {
                    return "Max amount cannot be less than min amount";
                }
                return null;
            },
        });
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });

            const [branchesRes, apptTypesRes] = await Promise.all([
                getBranchOptions(),
                getApptTypes(),
            ]);

            runInAction(() => {
                this.branchOptions = branchesRes.getOrThrow();
                this.feeTypeOptions = apptTypesRes.getOrThrow();
                // initialize feeMatrix with defaults 0
                const feeMap: Record<string, { online: number; offline: number }> = {};
                this.feeTypeOptions.forEach((t) => {
                    feeMap[t.apptTypeId] = { online: 0, offline: 0 };
                });
                this.feeMatrix = feeMap;
                this.initDataState = DataState.data(undefined);
            });
        } catch (error) {
            logger.error("Failed to load initial data for doctor fee management", error);
            runInAction(() => {
                this.initDataState = DataState.error(toAppError(error));
            });
        }
    }

    updateFee(apptTypeId: string, mode: "online" | "offline", value: number) {
        runInAction(() => {
            const existing = this.feeMatrix[apptTypeId] ?? { online: 0, offline: 0 };
            this.feeMatrix = {
                ...this.feeMatrix,
                [apptTypeId]: {
                    ...existing,
                    [mode]: isNaN(value) ? 0 : value,
                },
            };
        });
    }

    async loadDoctorsByBranch(branch: string) {
        try {
            const res = await queryStaff({
                searchQuery: null,
                isActive: true,
                roleIds: null,
                pageSize: 1000,
                pageNumber: 1,
            });

            const doctors = res.getOrThrow().content.filter(staff => staff.roleName.toLowerCase().includes('doctor'));

            runInAction(() => {
                this.doctorOptions = doctors;
            });
        } catch (error) {
            logger.error("Failed to load doctors for branch", branch, error);
            errorToast("Failed to load doctors for the selected branch");
        }
    }

    async save() {
        this.form.touchAll();
        if (!this.form.validateForm()) {
            errorToast("Please fix errors before saving");
            return;
        }

        let toastId;
        try {
            toastId = loadingToast("Saving doctor fees...");
            runInAction(() => {
                this.saveState = DataState.loading();
            });

            // Assuming a bulk endpoint would exist or we handle it via service
            // For now, let's just log the intended request and simulate success
            // In a real scenario, we'd call a bulk update service

            const payload = {
                branch: this.branch.value,
                doctors: this.applyTo.value === "all" ? "ALL" : this.selectedDoctors.value,
                consultationModes: this.consultationMode.value,
                fees: this.feeMatrix,
                minAmount: parseFloat(this.minAmount.value),
                maxAmount: parseFloat(this.maxAmount.value),
            };

            logger.info("Saving doctor fees bulk:", payload);

            // Mock delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });

            successToast("Doctor fees saved successfully", { id: toastId });
        } catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            errorToast(appError.message, { id: toastId });
        }
    }
}

export const DoctorFeeBulkContext = createContext<DoctorFeeBulkStore | null>(null);

export const useDoctorFeeBulkStore = () => {
    const store = useContext(DoctorFeeBulkContext);
    if (!store) {
        throw new Error("useDoctorFeeBulkStore must be used within DoctorFeeBulkContext.Provider");
    }
    return store;
};
