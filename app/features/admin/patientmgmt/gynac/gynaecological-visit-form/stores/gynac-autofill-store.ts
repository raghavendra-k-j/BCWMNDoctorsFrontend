import { action, makeObservable, observable } from "mobx";
import type { GynacFormStore } from "./gynac-form-store";
import { formatDateShort } from "@/core/utils/date-fmt";

/**
 * Handles all form-related autofill state and logic.
 * This class keeps the main store clean and focuses on business logic for data migration
 * between visits.
 */
export class GynacAutoFillStore {
    private store: GynacFormStore;

    //region Switch States for Auto-fill
    hopiAutoFill = false;
    cervicalAutoFill = false;
    menstrualAutoFill = false;
    otherAutoFill = false;
    //endregion

    constructor(store: GynacFormStore) {
        this.store = store;
        makeObservable(this, {
            hopiAutoFill: observable,
            cervicalAutoFill: observable,
            menstrualAutoFill: observable,
            otherAutoFill: observable,

            toggleHopiAutoFill: action,
            toggleCervicalAutoFill: action,
            toggleMenstrualAutoFill: action,
            toggleOtherAutoFill: action,

            autoFillHOPI: action,
            autoFillCervicalScreening: action,
            autoFillMenstrualDetails: action,
            autoFillOtherDetails: action,
            autoFillAll: action,

            clearHOPI: action,
            clearCervicalScreening: action,
            clearMenstrualDetails: action,
            clearOtherDetails: action,
            clearAll: action,

            resetFlags: action
        });
    }

    //#region Toggle Logic

    toggleHopiAutoFill(val: boolean) {
        this.hopiAutoFill = val;
        if (val) this.autoFillHOPI();
        else this.store.clearHOPI();
    }

    toggleCervicalAutoFill(val: boolean) {
        this.cervicalAutoFill = val;
        if (val) this.autoFillCervicalScreening();
        else this.store.clearCervicalScreening();
    }

    toggleMenstrualAutoFill(val: boolean) {
        this.menstrualAutoFill = val;
        if (val) this.autoFillMenstrualDetails();
        else this.store.clearMenstrualDetails();
    }

    toggleOtherAutoFill(val: boolean) {
        this.otherAutoFill = val;
        if (val) this.autoFillOtherDetails();
        else this.store.clearOtherDetails();
    }

    //#endregion

    //#region Auto-fill Actions

    /**
     * Fills the HOPI (History of Present Illness) section with data from the previous visit.
     */
    autoFillHOPI() {
        const prev = this.store.parentStore.previousVisitData;
        if (!prev || !prev.gynaecologyDetails) return;

        const gyn = prev.gynaecologyDetails;
        const head = prev.visitHeaderEntity;

        this.store.complaints.set(gyn.presentComplaints || "");
        this.store.doctorPrivateNotes.set(head?.doctorPrivateNotes || "");
    }

    /**
     * Fills the Cervical Cancer Screening section with data from the previous visit.
     */
    autoFillCervicalScreening() {
        const prev = this.store.parentStore.previousVisitData;
        if (!prev || !prev.gynaecologyDetails) return;

        const gyn = prev.gynaecologyDetails;

        this.store.cervicalScreeningDone.set(gyn.cervicalScreeningDone || "");
        this.store.cervicalScreeningType.set(gyn.cervicalScreeningType || "");
        this.store.cervicalScreeningLastDate.set(gyn.cervicalScreeningDate || "");
        this.store.cervicalScreeningResult.set(gyn.cervicalScreeningResult || "");
        this.store.cervicalScreeningComments.set(gyn.cervicalScreeningComments || "");
    }

    /**
     * Fills the Menstrual Details section with data from the previous visit.
     */
    autoFillMenstrualDetails() {
        const prev = this.store.parentStore.previousVisitData;
        if (!prev || !prev.gynaecologyDetails) return;

        const gyn = prev.gynaecologyDetails;

        this.store.menstrualStatus.set(gyn.menstrualStatus || "");
        this.store.lmp.set(gyn.lmp ? formatDateShort(new Date(gyn.lmp)) : "");
        this.store.menopauseAttainedYear.set(gyn.menopauseAttainedYear || "");
        this.store.para.set(gyn.para?.toString() || "");
        this.store.contraception.set(gyn.contraception || "");
        this.store.menstrualPattern.set(gyn.menstrualPattern || "");
        this.store.menarcheAge.set(gyn.menarche?.toString() || "");
        this.store.flow.set(gyn.flow || "");
        this.store.cycleLength.set(gyn.cycleLength ?? "");
        this.store.bleedingDuration.set(gyn.bleedingDuration || "");
        this.store.painWithPeriods.set(gyn.painWithPeriods || "");
        this.store.durationOfPain.set(gyn.painDuration || []);
        
        // Handle boolean spotting/bleeding
        this.store.interMenstrualBleeding.set(
            gyn.interMenstrualSpotting === true ? "yes" : (gyn.interMenstrualSpotting === false ? "no" : "")
        );
        this.store.postCoitalBleeding.set(
            gyn.postcoitalBleeding === true ? "yes" : (gyn.postcoitalBleeding === false ? "no" : "")
        );
        
        this.store.menstrualComments.set(gyn.menstrualComments || "");
    }

    /**
     * Fills the Other Details section with data from the previous visit.
     */
    autoFillOtherDetails() {
        const prev = this.store.parentStore.previousVisitData;
        if (!prev || !prev.gynaecologyDetails) return;

        const gyn = prev.gynaecologyDetails;

        this.store.micturition.set(gyn.micturition || []);
        this.store.micturitionComments.set(gyn.micturitionComments || "");
        this.store.bowels.set(gyn.bowels || null);
        this.store.bowelsComments.set(gyn.bowelsComments || "");
        this.store.recentWeightChange.set(gyn.weightChanges || "");
        this.store.recentWeightChangeComments.set(gyn.weightChangeComments || "");
        this.store.coitalHistory.set(gyn.coitalHistory || "");
    }

    /**
     * Performs a complete auto-fill of all sections from the previous visit data.
     */
    //#region Clear Actions

    /**
     * Clears the HOPI section.
     */
    clearHOPI() {
        this.store.complaints.set("");
        this.store.doctorPrivateNotes.set("");
    }

    /**
     * Clears the Cervical Cancer Screening section.
     */
    clearCervicalScreening() {
        this.store.cervicalScreeningDone.set(null);
        this.store.cervicalScreeningType.set(null);
        this.store.cervicalScreeningLastDate.set("");
        this.store.cervicalScreeningResult.set(null);
        this.store.cervicalScreeningComments.set("");
    }

    /**
     * Clears the Menstrual Details section.
     */
    clearMenstrualDetails() {
        this.store.menstrualStatus.set(null);
        this.store.lmp.set("");
        this.store.menopauseAttainedYear.set("");
        this.store.para.set("");
        this.store.contraception.set(null);
        this.store.menstrualPattern.set(null);
        this.store.menarcheAge.set("");
        this.store.flow.set(null);
        this.store.cycleLength.set("");
        this.store.bleedingDuration.set("");
        this.store.painWithPeriods.set(null);
        this.store.durationOfPain.set([]);
        this.store.interMenstrualBleeding.set("");
        this.store.postCoitalBleeding.set("");
        this.store.menstrualComments.set("");
    }

    /**
     * Clears the Other Details section.
     */
    clearOtherDetails() {
        this.store.micturition.set([]);
        this.store.micturitionComments.set("");
        this.store.bowels.set(null);
        this.store.bowelsComments.set("");
        this.store.recentWeightChange.set("");
        this.store.recentWeightChangeComments.set("");
        this.store.coitalHistory.set("");
    }

    /**
     * Clears all sections of the form.
     */
    clearAll() {
        this.clearHOPI();
        this.clearCervicalScreening();
        this.clearMenstrualDetails();
        this.clearOtherDetails();
    }

    //#endregion

    autoFillAll() {
        this.hopiAutoFill = true;
        this.cervicalAutoFill = true;
        this.menstrualAutoFill = true;
        this.otherAutoFill = true;
        
        this.autoFillHOPI();
        this.autoFillCervicalScreening();
        this.autoFillMenstrualDetails();
        this.autoFillOtherDetails();
    }

    resetFlags() {
        this.hopiAutoFill = false;
        this.cervicalAutoFill = false;
        this.menstrualAutoFill = false;
        this.otherAutoFill = false;
    }

    //#endregion
}
