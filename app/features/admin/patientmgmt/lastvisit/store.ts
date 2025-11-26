import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { makeObservable, observable, runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { AppError } from "@/core/error/app-error";

export type AppointmentDetails = {
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
  reasonForConsultation: string;
  paymentStatus: "Paid" | "Pending" | "Failed";
  reportsAttached: Array<{
    fileName: string;
    fileSize: string;
    fileUrl: string;
  }>;
};

export type LastVisitDetails = {
  lastVisitDate: string;
  visitType: string;
  complaints: string;
  symptoms: string;
  diagnosis: string;
  risks: string;
  planOfManagement: string;
  tests: string;
  scans: string;
  prescriptions: string;
  doctorNotes: string;
};

export class ConsultationFormStore {
  form = new FieldsController();
  
  // Visit Information
  visitNumber!: FieldState<string>;
  visitType!: FieldState<string>;
  seenBy!: FieldState<string>;
  
  // Patient Complaints & Symptoms
  chiefComplaints!: FieldState<string>;
  symptoms!: FieldState<string>;
  
  // Clinical Assessment
  diagnosis!: FieldState<string>;
  risks!: FieldState<string>;
  planOfManagement!: FieldState<string>;
  prescriptions!: FieldState<string>;
  doctorNotes!: FieldState<string>;
  visibleToPatient!: FieldState<boolean>;
  
  // Tests & Scans
  labTests!: FieldState<string>;
  scansImaging!: FieldState<string>;
  
  // Follow-Up
  followUpDate!: FieldState<Date | null>;
  
  // Appointment Details
  appointmentDetails: AppointmentDetails = {
    appointmentDate: "",
    appointmentTime: "",
    appointmentType: "",
    reasonForConsultation: "",
    paymentStatus: "Pending",
    reportsAttached: []
  };
  appointmentDetailsState: DataState<void> = DataState.init();
  
  // Last Visit Details
  lastVisitDetails: LastVisitDetails | null = null;
  lastVisitDetailsState: DataState<void> = DataState.init();
  isLastVisitExpanded: boolean = false;
  
  constructor() {
    this.initFields();
    this.prefillDummyData();
    
    makeObservable(this, {
      appointmentDetails: observable,
      appointmentDetailsState: observable.ref,
      lastVisitDetails: observable,
      lastVisitDetailsState: observable.ref,
      isLastVisitExpanded: observable,
    });
  }
  
  private initFields() {
    // Visit Information
    this.visitNumber = this.form.field<string>("visitNumber", "");
    this.visitType = this.form.field<string>("visitType", "Online");
    this.seenBy = this.form.field<string>("seenBy", "");
    
    // Patient Complaints & Symptoms
    this.chiefComplaints = this.form.field<string>("chiefComplaints", "");
    this.symptoms = this.form.field<string>("symptoms", "");
    
    // Clinical Assessment
    this.diagnosis = this.form.field<string>("diagnosis", "");
    this.risks = this.form.field<string>("risks", "");
    this.planOfManagement = this.form.field<string>("planOfManagement", "");
    this.prescriptions = this.form.field<string>("prescriptions", "");
    this.doctorNotes = this.form.field<string>("doctorNotes", "");
    this.visibleToPatient = this.form.field<boolean>("visibleToPatient", false);
    
    // Tests & Scans
    this.labTests = this.form.field<string>("labTests", "");
    this.scansImaging = this.form.field<string>("scansImaging", "");
    
    // Follow-Up
    this.followUpDate = this.form.field<Date | null>("followUpDate", null);
  }

  private prefillDummyData() {
    // Prefill form with dummy data (read-only/display only)
    this.visitNumber.set("VN-2024-001");
    this.visitType.set("Online");
    this.seenBy.set("Dr. Sarah Johnson");
    
    this.chiefComplaints.set("Patient complains of persistent headaches and mild fever for the past 3 days. Also experiencing fatigue and body aches.");
    this.symptoms.set("Headache (severe), Fever (99.5°F), Fatigue, Body aches, Mild nausea");
    
    this.diagnosis.set("Viral infection with tension headache. Possible migraine trigger due to stress and lack of sleep.");
    this.risks.set("Dehydration risk if fever persists. Monitor for signs of bacterial infection.");
    this.planOfManagement.set("1. Rest and adequate hydration\n2. Pain management with prescribed medication\n3. Monitor temperature twice daily\n4. Follow up if symptoms worsen or persist beyond 5 days");
    this.prescriptions.set("1. Paracetamol 500mg - Take 1 tablet every 6 hours as needed for fever/pain\n2. Ibuprofen 400mg - Take 1 tablet twice daily after meals\n3. Multivitamin - Once daily for 7 days");
    this.doctorNotes.set("Patient appears anxious about work stress. Advised stress management techniques and adequate sleep. Discussed potential triggers for headaches.");
    this.visibleToPatient.set(true);
    
    this.labTests.set("1. Complete Blood Count (CBC)\n2. Erythrocyte Sedimentation Rate (ESR)\n3. C-Reactive Protein (CRP) test");
    this.scansImaging.set("CT Scan of head if symptoms persist beyond 7 days or worsen significantly");
    
    // Set follow-up date to 7 days from now
    const followUpDate = new Date();
    followUpDate.setDate(followUpDate.getDate() + 7);
    this.followUpDate.set(followUpDate);
    
    // Prefill appointment details (hardcoded)
    this.appointmentDetails = {
      appointmentDate: "January 15, 2024",
      appointmentTime: "10:00 AM",
      appointmentType: "First-time",
      reasonForConsultation: "Persistent headaches and fever",
      paymentStatus: "Paid",
      reportsAttached: [
        {
          fileName: "Previous Blood Test Report.pdf",
          fileSize: "2.5 MB",
          fileUrl: "#"
        },
        {
          fileName: "Medical History.pdf",
          fileSize: "1.2 MB",
          fileUrl: "#"
        }
      ]
    };
    this.appointmentDetailsState = DataState.data(undefined);
    
    // Prefill last visit details (hardcoded)
    this.lastVisitDetails = {
      lastVisitDate: "December 20, 2023",
      visitType: "Online",
      complaints: "Patient complained of mild back pain and stiffness in the morning. Pain increases with prolonged sitting.",
      symptoms: "Lower back pain (moderate), Morning stiffness, Pain on bending",
      diagnosis: "Muscular strain in lower back region. Likely due to poor posture and lack of regular exercise.",
      risks: "Risk of chronic back pain if posture not corrected. Potential muscle weakness.",
      planOfManagement: "1. Physical therapy exercises\n2. Posture correction techniques\n3. Pain management with medication\n4. Regular stretching routine",
      tests: "1. X-Ray of lumbar spine\n2. Complete Blood Count (CBC)",
      scans: "MRI of lower back if pain persists beyond 2 weeks",
      prescriptions: "1. Diclofenac 50mg - Take 1 tablet twice daily after meals for 5 days\n2. Muscle relaxant - Take 1 tablet at bedtime\n3. Calcium + Vitamin D supplement - Once daily",
      doctorNotes: "Patient has sedentary lifestyle. Strongly advised regular exercise and yoga. Discussed ergonomic workspace setup."
    };
    this.lastVisitDetailsState = DataState.data(undefined);
  }

  toggleLastVisitExpanded() {
    runInAction(() => {
      this.isLastVisitExpanded = !this.isLastVisitExpanded;
    });
  }

  async loadAppointmentDetails() {
    // This method is kept for the component but data is already prefilled
    // You can replace this with actual API call later
    try {
      runInAction(() => this.appointmentDetailsState = DataState.loading());
      
      // Data is already prefilled in constructor, so just set to loaded
      runInAction(() => {
        this.appointmentDetailsState = DataState.data(undefined);
      });
    } catch (error) {
    //   runInAction(() => this.appointmentDetailsState = DataState.error(error));
         this.appointmentDetailsState = DataState.error(error as AppError);
    }
  }

  async loadLastVisitDetails() {
    // This method is kept for the component but data is already prefilled
    // You can replace this with actual API call later
    try {
      runInAction(() => this.lastVisitDetailsState = DataState.loading());
      
      // Data is already prefilled in constructor, so just set to loaded
      runInAction(() => {
        this.lastVisitDetailsState = DataState.data(undefined);
      });
    } catch (error) {
     this.lastVisitDetailsState = DataState.error(error as AppError);
    }
  }
}