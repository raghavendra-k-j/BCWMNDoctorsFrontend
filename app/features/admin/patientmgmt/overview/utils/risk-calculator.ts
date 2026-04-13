import { RhFactor } from "@/domain/common/models/rh-factor";
import type { PatientDetails } from "@/domain/patientmgmt/models/patient-details";


export function getPregnancyRisks(patientDetails: PatientDetails): string[] {
    const risks: string[] = [];
    if (patientDetails.age < 18 || patientDetails.age > 35) {
        risks.push("Age < 18 or Age > 35");
    }
    // if (patientDetails.bloodRhFactor?.value === RhFactor.NEGATIVE.value) {
    //     risks.push("Blood Group Rh -ve");
    // }
    return risks;
}

export function getGynaeRisks(patientDetails: PatientDetails): string[] {
    const risks: string[] = [];
    if (patientDetails.age > 65) {
        risks.push("Age > 65");
    }
    return risks;
}