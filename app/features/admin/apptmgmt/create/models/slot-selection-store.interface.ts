import type { SelectedSlot } from "../../models/selected-slot";
import type { SelectedPatient } from "./selected-patient";

export interface ISlotSelectionStore {
    // State
    apptDate: Date;
    selectedSlot: SelectedSlot | null;
    selectedPatientForAppt: SelectedPatient | null;
    
    // Computed
    canGoToConsulationDetails: boolean;

    // Lifecycle
    mount(): void;
    unmount(): void;

    // Actions
    gotoConsultationDetails(): void;
}
