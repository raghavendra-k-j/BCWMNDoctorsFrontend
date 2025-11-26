// import { useParams } from "react-router-dom";

// export default function LastVisitPage() {
//   const { patientId } = useParams();

//   return (
//     <div className="p-6">
//       <h2 className="text-2xl font-semibold mb-4">Last Visit</h2>
//       {/* Add your last visit details content here */}
//       <p>Patient ID: {patientId}</p>
//     </div>
//   );
// }
import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { ConsultationFormStore } from "./store";
import { ConsultationFormContext, useConsultationFormStore } from "./context";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { CheckCircle, Clock, XCircle, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";

// Loader function - REQUIRED
export async function loader({ params }: LoaderFunctionArgs) {
  const patientId = params.patientId;
  
  try {
    return {
      patientId: patientId,
    };
  } catch (error) {
    console.error("Error loading consultation form:", error);
    throw error;
  }
}

// Main component
export default function ConsultationFormPage() {
  const data = useLoaderData<typeof loader>();
  const store = new ConsultationFormStore();
  
  return (
    <ConsultationFormContext.Provider value={store}>
      <div className="p-4 lg:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          <div className="space-y-4">
            {/* <AppointmentInformationCard /> */}
            {/* <VisitInformationCard /> */}
               <LastVisitStatusCard />
                <ClinicalAssessmentCard />
      
          </div>
          <div className="space-y-4">
         
                 <PatientComplaintsCard />
            <TestsScansCard />
            {/* <FollowUpCard /> */}
          </div>
        </div>
      </div>
    </ConsultationFormContext.Provider>
  );
}

// Appointment Information Card
function AppointmentInformationCard() {
  const store = useConsultationFormStore();
  const appointmentDetails = store.appointmentDetails;
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Appointment Information</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent>
        <div className="divide-y divide-default">
          <div className="p-4 space-y-2">
            <CompactInfoRow
              label="Appointment Date"
              value={appointmentDetails.appointmentDate}
            />
            <CompactInfoRow
              label="Appointment Time"
              value={appointmentDetails.appointmentTime}
            />
            <CompactInfoRow
              label="Appointment Type"
              value={appointmentDetails.appointmentType}
            />
            <CompactInfoRow
              label="Reason for Consultation"
              value={appointmentDetails.reasonForConsultation}
            />
          </div>
          
          <div className="p-4">
            <PaymentStatusView paymentStatus={appointmentDetails.paymentStatus} />
          </div>
          
          {appointmentDetails.reportsAttached.length > 0 && (
            <div className="p-4">
              <ReportsAttachedView reports={appointmentDetails.reportsAttached} />
            </div>
          )}
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Visit Information Card
function VisitInformationCard() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Visit Information</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4 space-y-2">
        <CompactInfoRow
          label="Visit Number"
          value={store.visitNumber.value}
        />
        <CompactInfoRow
          label="Visit Type"
          value={store.visitType.value}
        />
        <CompactInfoRow
          label="Seen By"
          value={store.seenBy.value}
        />
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Patient Complaints Card
function PatientComplaintsCard() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Patient Complaints & Symptoms</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4 space-y-3">
        <CompactTextSection
          label="Chief Complaints"
          value={store.chiefComplaints.value}
        />
        <CompactTextSection
          label="Symptoms"
          value={store.symptoms.value}
        />
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Clinical Assessment Card
function ClinicalAssessmentCard() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Clinical Assessment</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4 space-y-3">
        <CompactTextSection
          label="Diagnosis"
          value={store.diagnosis.value}
        />
        <CompactTextSection
          label="Risks"
          value={store.risks.value}
        />
        <CompactTextSection
          label="Plan of Management"
          value={store.planOfManagement.value}
        />
        <CompactTextSection
          label="Prescriptions"
          value={store.prescriptions.value}
        />
        {store.doctorNotes.value && (
          <CompactTextSection
            label="Doctor Notes"
            value={store.doctorNotes.value}
          />
        )}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-muted-foreground">Visible to patient</span>
          <span className="text-sm font-medium">
            {store.visibleToPatient.value ? "Yes" : "No"}
          </span>
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Tests & Scans Card
function TestsScansCard() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Tests & Scans</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4 space-y-3">
        <CompactTextSection
          label="Lab Tests Prescribed"
          value={store.labTests.value}
        />
        <CompactTextSection
          label="Scans/Imaging Prescribed"
          value={store.scansImaging.value}
        />
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Follow-Up Card
function FollowUpCard() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Follow-Up</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <CompactInfoRow
          label="Follow-up Date"
          value={store.followUpDate.value ? new Date(store.followUpDate.value).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }) : "-"}
        />
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Last Visit Status Card (Collapsible)
function LastVisitStatusCard() {
  const store = useConsultationFormStore();
  
  return (
    <Observer>
      {() => {
        if (!store.lastVisitDetails) return null;
        
        const lastVisit = store.lastVisitDetails;
        
        return (
          <DetailPanelCard>
            <DetailPanelHeader>
              <div className="flex items-center justify-between w-full">
                <DetailPanelTitle>Last Visit Status</DetailPanelTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => store.toggleLastVisitExpanded()}
                  className="h-8"
                >
                  {store.isLastVisitExpanded ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4" />
                  )}
                </Button>
              </div>
            </DetailPanelHeader>
            <DetailPanelContent>
              <div className="p-4 space-y-2">
                <CompactInfoRow
                  label="Last Visit Date"
                  value={lastVisit.lastVisitDate}
                />
                <CompactInfoRow
                  label="Visit Type"
                  value={lastVisit.visitType}
                />
              </div>
              
              {store.isLastVisitExpanded && (
                <div className="divide-y divide-default">
                  <div className="p-4 space-y-3">
                    <CompactTextSection
                      label="Complaints"
                      value={lastVisit.complaints}
                    />
                    <CompactTextSection
                      label="Symptoms"
                      value={lastVisit.symptoms}
                    />
                    <CompactTextSection
                      label="Diagnosis"
                      value={lastVisit.diagnosis}
                    />
                    <CompactTextSection
                      label="Risks"
                      value={lastVisit.risks}
                    />
                    <CompactTextSection
                      label="Plan of Management"
                      value={lastVisit.planOfManagement}
                    />
                    <CompactTextSection
                      label="Tests"
                      value={lastVisit.tests}
                    />
                    <CompactTextSection
                      label="Scans"
                      value={lastVisit.scans}
                    />
                    <CompactTextSection
                      label="Prescriptions"
                      value={lastVisit.prescriptions}
                    />
                    <CompactTextSection
                      label="Doctor Notes"
                      value={lastVisit.doctorNotes}
                    />
                  </div>
                </div>
              )}
            </DetailPanelContent>
          </DetailPanelCard>
        );
      }}
    </Observer>
  );
}

// Helper Components - Compact versions
function CompactInfoRow({ 
  label, 
  value 
}: { 
  label: string; 
  value: string;
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}

function CompactTextSection({ 
  label, 
  value 
}: { 
  label: string; 
  value: string;
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className="text-sm whitespace-pre-wrap">{value}</div>
    </div>
  );
}

function PaymentStatusView({ paymentStatus }: { paymentStatus: "Paid" | "Pending" | "Failed" }) {
  const statusConfig: Record<string, {
    bgColor: string;
    badgeBgColor: string;
    textColor: string;
    icon: LucideIcon;
  }> = {
    "Paid": {
      bgColor: "bg-success-50",
      badgeBgColor: "bg-success-600",
      textColor: "text-success-700",
      icon: CheckCircle
    },
    "Pending": {
      bgColor: "bg-amber-50",
      badgeBgColor: "bg-amber-600",
      textColor: "text-amber-900",
      icon: Clock
    },
    "Failed": {
      bgColor: "bg-destructive-50",
      badgeBgColor: "bg-destructive-600",
      textColor: "text-destructive-700",
      icon: XCircle
    }
  };

  const config = statusConfig[paymentStatus] || statusConfig["Pending"];
  const IconComponent = config.icon;

  return (
    <div className={cn("p-3 rounded-lg transition-all", config.bgColor)}>
      <div className="flex items-center gap-2">
        <div className={cn("p-1.5 rounded-lg", config.badgeBgColor)}>
          <IconComponent className={cn("size-5 text-white")} />
        </div>
        <div>
          <div className={cn("text-xs font-medium", config.textColor)}>Payment Status</div>
          <div className={cn("text-sm font-semibold", config.textColor)}>{paymentStatus}</div>
        </div>
      </div>
    </div>
  );
}

function ReportsAttachedView({ reports }: { reports: Array<{ fileName: string; fileSize: string; fileUrl: string }> }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-2">
        Reports Attached ({reports.length})
      </div>
      
      <div className="space-y-1.5">
        {reports.map((report, index) => (
          <div 
            key={index}
            className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <FileText className="size-3.5 text-gray-600" />
              <div>
                <div className="text-xs font-medium">{report.fileName}</div>
                <div className="text-xs text-muted-foreground">{report.fileSize}</div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open(report.fileUrl, '_blank')}
              className="h-7 text-xs"
            >
              Open
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}