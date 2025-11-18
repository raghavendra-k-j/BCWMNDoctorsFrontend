import type { TFunction } from "i18next";
import { makeObservable } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { PatientDetailsStore } from "../details/store";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";


//region Context and Hook
export const PatientProfileEditContext = createContext<PatientProfileEditStore | null>(null);
export const usePatientProfileEditStore = () => {
    const store = useContext(PatientProfileEditContext);
    if (!store) {
        throw new Error("usePatientProfileEditStore must be used within a PatientProfileEditContext.Provider");
    }
    return store;
};


//region Types
type PatientProfileEditStoreProps = {
    navigation: NavigateFunction;
    patientDetailsStore: PatientDetailsStore;
}
//endregion


//region Store
export class PatientProfileEditStore {



    // Input Props
    navigation: NavigateFunction
    patientDetailsStore: PatientDetailsStore;

    form = new FieldsController();

    // Basic Information
    hospitalNo!: FieldState<string>;
    name!: FieldState<string>;
    dob!: FieldState<Date | null>;
    occupation!: FieldState<string>;

    // Contact Information
    phone!: FieldState<string>;
    phoneSecondary!: FieldState<string>;
    whatsappNumber!: FieldState<string>;
    email!: FieldState<string>;

    // Address Information
    addressLine1!: FieldState<string>;
    addressLine2!: FieldState<string>;
    city!: FieldState<string>;
    state!: FieldState<string>;
    country!: FieldState<string>;
    pincode!: FieldState<string>;

    // Husband Information
    husbandName!: FieldState<string>;
    husbandPhone!: FieldState<string>;
    husbandEmail!: FieldState<string>;
    husbandBloodGroup!: FieldState<string>;
    husbandBloodRhFactor!: FieldState<string>;

    // Medical Information
    bloodGroup!: FieldState<string>;
    bloodRhFactor!: FieldState<string>;
    menstrualCycle!: FieldState<string>;
    riskFactors!: FieldState<string>;
    planOfManagement!: FieldState<string>;
    basicComments!: FieldState<string>;
    consultantIncharge!: FieldState<string>;

    // Emergency Contact Information
    emergencyContactName!: FieldState<string>
    emergencyContactRelationship!: FieldState<string>
    emergencyContactPhone!: FieldState<string>




    constructor({ navigation, patientDetailsStore }: PatientProfileEditStoreProps) {
        this.navigation = navigation;
        this.patientDetailsStore = patientDetailsStore;
        makeObservable(this, {});
        this.initFormFields();
    }

    //region Form Fields
    private initFormFields(): void {
        // Basic Information
        this.hospitalNo = this.form.field<string>("hospitalNo", "");
        this.name = this.form.field<string>("name", "");
        this.dob = this.form.field<Date | null>("dob", null);
        this.occupation = this.form.field<string>("occupation", "");

        // Contact Information
        this.phone = this.form.field<string>("phone", "");
        this.phoneSecondary = this.form.field<string>("phoneSecondary", "");
        this.whatsappNumber = this.form.field<string>("whatsappNumber", "");
        this.email = this.form.field<string>("email", "");

        // Address Information
        this.addressLine1 = this.form.field<string>("addressLine1", "");
        this.addressLine2 = this.form.field<string>("addressLine2", "");
        this.city = this.form.field<string>("city", "");
        this.state = this.form.field<string>("state", "");
        this.country = this.form.field<string>("country", "");
        this.pincode = this.form.field<string>("pincode", "");

        // Husband Information
        this.husbandName = this.form.field<string>("husbandName", "");
        this.husbandPhone = this.form.field<string>("husbandPhone", "");
        this.husbandEmail = this.form.field<string>("husbandEmail", "");
        this.husbandBloodGroup = this.form.field<string>("husbandBloodGroup", "");
        this.husbandBloodRhFactor = this.form.field<string>("husbandBloodRhFactor", "");

        // Medical Information
        this.bloodGroup = this.form.field<string>("bloodGroup", "");
        this.bloodRhFactor = this.form.field<string>("bloodRhFactor", "");
        this.menstrualCycle = this.form.field<string>("menstrualCycle", "");
        this.riskFactors = this.form.field<string>("riskFactors", "");
        this.planOfManagement = this.form.field<string>("planOfManagement", "");
        this.basicComments = this.form.field<string>("basicComments", "");
        this.consultantIncharge = this.form.field<string>("consultantIncharge", "");

        // Emergency Contact Information
        this.emergencyContactName = this.form.field<string>("emergencyContactName", "");
        this.emergencyContactRelationship = this.form.field<string>("emergencyContactRelationship", "");
        this.emergencyContactPhone = this.form.field<string>("emergencyContactPhone", "");
    }


    //region Save
    savePatientDetails(): void {
        throw new Error("Method not implemented.");
    }
    //endregion


}
//endregion