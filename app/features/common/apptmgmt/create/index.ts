// Main store and types
export { CreateApptStore, CreateApptContext, useCreateApptStore, type CreateApptStoreProps, CreateApptStepId, type CreateApptStep } from './store';

// Models
export * from './models';

// Stores
export { ConsultationDetailsStore, ConsulationDetailsContext, useConsultationDetailsStore } from './stores/consultation-details-store';
export { ConfirmCreateApptStore, ConfirmCreateApptContext, useConfirmCreateApptStore } from './stores/review-store';
export { SlotSelectStore, SlotSelectContext, useSlotSelectStore } from './stores/staff-slot-select-store';
export { PatientSlotSelectStore, SlotSelectContext as PatientSlotSelectContext, usePatientSlotSelectStore } from './stores/patient-slot-select-store';

// Views
export { ConsultationDetailsView } from './views/consultation-details-view';
export { ConfirmCreateApptView } from './views/review-view';
export { SlotSelectView } from './views/staff-slot-select-view';
export { PatientSlotSelectView as PatientSlotSelectViewWithStore } from './views/patient-slot-select-view';

// Pages
export { default as StaffCreateAppointmentPage } from './pages/staff-create-page';
export { default as PatientCreateAppointmentPage } from './pages/patient-create-page';
