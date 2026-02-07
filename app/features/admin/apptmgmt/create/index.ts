// Main store and types
export { CreateApptStore, CreateApptContext, useCreateApptStore, type CreateApptStoreProps, CreateApptStepId, type CreateApptStep } from './store';

// Staff slot select (with patient selector)
export { SlotSelectStore, SlotSelectContext, useSlotSelectStore } from './staff-slot-select/store';
export { SlotSelectView } from './staff-slot-select/view';

// Patient slot select (no patient selector - patient is pre-selected)
export { PatientSlotSelectStore, SlotSelectContext as PatientSlotSelectContext, usePatientSlotSelectStore } from './patient-slot-select/store';
export { PatientSlotSelectView } from './patient-slot-select/view';

// Consultation details
export { ConsultationDetailsStore, ConsulationDetailsContext, useConsultationDetailsStore } from './consulation-details/store';

// Review and confirm
export { ConfirmCreateApptStore, ConfirmCreateApptContext, useConfirmCreateApptStore } from './review/store';

// Modelss
export type { SelectedSlot } from '../models/selected-slot';
export type { SelectedPatient, SelectedPatientSchema, toSelectedPatient, fromCurrentPatientUser } from './models/selected-patient';
