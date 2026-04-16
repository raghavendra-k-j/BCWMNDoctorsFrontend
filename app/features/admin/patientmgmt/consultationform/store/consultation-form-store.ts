import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, observable } from "mobx";
import type { SessionStore } from "@/features/session/store";
import type { AppStore } from "@/features/app-shell/store";
import { VisitFormStore } from "../visitform/store";
import { LabsScansStore } from "../labsscans/store";
import { NextAppointmentStore } from "../nextappointment/store";
import { GynacBranchStore } from "../../gynac/gynaecological-visit-form/stores/gynac-branch-store";
import type { VisitApptStore } from "../../components/visit-appt/store";
import { PrescriptionStore } from "../../shared/prescription/prescription-store";
import { DataState } from "@/ui/utils/data-state";
import type { ConsultationRecord, PregnancySummary } from "../../api/visithistoryapi/model";
import { ConsultationDataLoader } from "./consultation-data-loader";
import { ConsultationFormActions } from "./consultation-form-actions";
import { ConsultationSubmissionHandler } from "./consultation-submission-handler";
import { ConsultationListStore } from "./consultation-list-store";
import { ConsultationPrinter } from "./consultation-printer";
import { ConsultationStatusHelper } from "./consultation-status-helper";

export type FormMode = "view" | "add" | "edit";

export class ConsultationFormStore {
  // Proxy Getters for backward compatibility (UI uses these)
  get isAddMode() { return this.mode === "add"; }
  get isEditMode() { return this.mode === "edit"; }
  get isViewMode() { return this.mode === "view"; }
  get isFormOpen() { return this.mode === "add" || this.mode === "edit"; }
  get consultations() { return this.listStore.consultations; }
  get totalItems() { return this.listStore.totalItems; }
  get filteredConsultations() { return this.listStore.filteredConsultations; }
  get isReadOnly() { return this.formActions.isReadOnly; }
  get statusFilters() { return this.listStore.statusFilters; }
  get fromDate() { return this.listStore.fromDate; }
  get toDate() { return this.listStore.toDate; }
  get searchQuery() { return this.listStore.searchQuery; }
  get selectedItems() { return this.listStore.selectedItems; }
  get currentPage() { return this.listStore.currentPage; }
  get pageSize() { return this.listStore.pageSize; }
  get hasUnsavedChanges() {
    return this.form.hasChanges;
  }

  form = new FieldsController();
  sessionStore: SessionStore;
  appStore: AppStore;
  visitApptStore: VisitApptStore;

  // Sub-stores
  visitForm: VisitFormStore;
  labsScans: LabsScansStore;
  nextAppointment: NextAppointmentStore;
  branchStore: GynacBranchStore;
  prescriptionStore: PrescriptionStore;

  // Domain Logic Sub-stores
  dataLoader: ConsultationDataLoader;
  formActions: ConsultationFormActions;
  submissionHandler: ConsultationSubmissionHandler;
  listStore: ConsultationListStore;
  printer: ConsultationPrinter;
  statusHelper: ConsultationStatusHelper;

  // Shared State
  currentPatientId: string | null = null;
  mode: FormMode = "view";
  editingConsultationId: string | null = null;
  fallbackApptId: string | null = null;
  parentVisitId: number = 0;
  activeTab: 'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment' = 'form';

  allConsultations: ConsultationRecord[] = [];
  pregnancyData: PregnancySummary | null = null;

  // Shared Load States
  loadState: DataState<void> = DataState.init();
  visitNumberLoadState: DataState<void> = DataState.init();
  submitState: DataState<void> = DataState.init();
  pregnancyLoadState: DataState<void> = DataState.init();
  previousVisitLoadState: DataState<ConsultationRecord> = DataState.init();
  previousVisitData: ConsultationRecord | null = null;
  isCalculatingStatus: boolean = false;

  constructor(sessionStore: SessionStore, appStore: AppStore, visitApptStore: VisitApptStore) {
    this.sessionStore = sessionStore;
    this.appStore = appStore;
    this.visitApptStore = visitApptStore;

    this.visitForm = new VisitFormStore(this.form, this.sessionStore);
    this.labsScans = new LabsScansStore(this.form);
    this.nextAppointment = new NextAppointmentStore(this.form, () => this.visitForm.visitDate.value);
    this.branchStore = new GynacBranchStore();
    this.prescriptionStore = new PrescriptionStore("Anc");

    // Initialize Domain Logic Sub-stores
    this.dataLoader = new ConsultationDataLoader(this);
    this.formActions = new ConsultationFormActions(this);
    this.submissionHandler = new ConsultationSubmissionHandler(this);
    this.listStore = new ConsultationListStore(this);
    this.printer = new ConsultationPrinter(this);
    this.statusHelper = new ConsultationStatusHelper(this);

    makeAutoObservable(this, {
      loadState: observable.ref,
      visitNumberLoadState: observable.ref,
      submitState: observable.ref,
      pregnancyLoadState: observable.ref,
      previousVisitLoadState: observable.ref,
    });

    this.formActions.init();
  }

  // region Proxy Methods
  loadConsultations(patientId: string, visitType?: string) { return this.dataLoader.loadConsultations(patientId, visitType); }
  enterAddMode(params?: { visitCategory?: string; parentVisitId?: string }) { return this.formActions.enterAddMode(params); }
  enterEditMode(id: string) { return this.formActions.enterEditMode(id); }
  exitFormMode() { return this.formActions.exitFormMode(); }
  saveConsultation() { return this.submissionHandler.saveConsultation(); }
  printSingleConsultation(id: number) { return this.printer.printSingle(id); }
  printSelectedConsultations() { return this.printer.printBatch(); }
  startRelatedVisit(parent: ConsultationRecord, category: string) { return this.formActions.startRelatedVisit(parent, category); }
  updateVisitStatusBasedOnCategory(force?: boolean) { return this.statusHelper.updateVisitStatus(force); }

  changeSearchQuery(q: string) { this.listStore.changeSearchQuery(q); }
  setStatusFilters(s: string[]) { this.listStore.setStatusFilters(s); }
  setDateFilters(f: string, t: string) { this.listStore.setDateFilters(f, t); }
  changePage(p: number) { this.listStore.changePage(p); }
  changePageSize(s: number) { this.listStore.changePageSize(s); }
  toggleItemSelection(id: number) { this.listStore.toggleItemSelection(id); }
  selectAllItems() { this.listStore.selectAllItems(); }
  clearSelection() { this.listStore.clearSelection(); }
  setActiveTab(tab: 'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment') { this.activeTab = tab; }
  // endregion
}
