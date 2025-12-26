import { useAncAddStore } from "./context";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { SelectField } from "@/ui/components/select-field";
import { DateField } from "@/ui/components/date-field";

// Section: Visit Details form fields
export function VisitDetailsView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Visit Details</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          <TextField
            id="input-visit-number"
            label="Visit #"
            required
            className="col-span-12 md:col-span-4"
            field={store.visitNumber}
            placeholder="Enter visit number"
          />

          <DateField
            id="input-visit-date"
            label="Visit Date"
            required
            className="col-span-12 md:col-span-4"
            field={store.visitDate}
          />

          <TextField
            id="input-seen-by"
            placeholder="Enter provider name"
            className="col-span-12 md:col-span-4"
            required
            label="Seen By"
            field={store.seenBy}
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Obstetric and Gynae History
export function ObstetricHistoryView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Obstetric and Gynae History</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          <DateField
            className="col-span-12 md:col-span-4"
            label="LMP"
            // required
            field={store.lmp}
          />
          <TextField
            className="col-span-12 md:col-span-4"
            label="Para"
            // type="number"
            // required
            field={store.para}
            placeholder="e.g., G2P1"
          />
          <TextField
            className="col-span-12 md:col-span-4"
            label="Contraception"
            // required
            field={store.contraception}
            placeholder="Enter contraception method"
          />
          <TextField
            className="col-span-12 md:col-span-6"
            label="Previous Smear"
            // required
            field={store.previousSmear}
            placeholder="Enter previous smear details"
          />
          <TextField
            className="col-span-12 md:col-span-6"
            label="Menstrual Cycles"
            // required
            field={store.menstrualCycles}
            placeholder="Enter menstrual cycle details"
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Presenting Complaints
export function PresentingComplaintsView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Presenting Complaints</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          <TextAreaField
            className="col-span-12"
            label="Complaints"
            // required
            field={store.complaints}
            placeholder="Enter patient complaints"
          />
          <TextField
            className="col-span-12 md:col-span-6"
            label="Micturition"
            // required
            field={store.micturition}
            placeholder="Enter micturition details"
          />
          <TextField
            className="col-span-12 md:col-span-6"
            label="Bowels"
            // required
            field={store.bowels}
            placeholder="Enter bowel details"
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Physical Examinations
export function PhysicalExaminationsView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Physical Examinations</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="space-y-6">
          {/* Height, Weight, BMI Row */}
          <div className="grid grid-cols-12 gap-6">
            <TextField
              className="col-span-12 md:col-span-2"
              label="Height (cm)"
              // required
              field={store.height}
              type="number"
              placeholder="e.g., 165"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="Weight (KG)"
              // required
              field={store.weight}
              type="number"
              placeholder="e.g., 60"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="BMI"
              field={store.bmi}
              // disabled
              readOnly
              placeholder="Auto-calculated"
            />
            {/* Pallor, Goiter, Pulse, BP Row */}
            <TextField
              className="col-span-12 md:col-span-2"
              label="Pallor"
              // required
              field={store.pallor}
              placeholder="e.g., Absent"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="Goiter"
              // required
              field={store.goiter}
              placeholder="e.g., Absent"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="Pulse (BPM)"
              type="number"
              // required
              field={store.pulse}
              placeholder="e.g., 72"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="BP Systolic"
              type="number"
              // required
              field={store.bpSystolic}
              placeholder="e.g., 120"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="BP Diastolic"
              type="number"
              // required
              field={store.bpDiastolic}
              placeholder="e.g., 80"
            />

            {/* CVS, Breasts, RS Row */}
            <TextField
              className="col-span-12 md:col-span-2"
              label="CVS"
              // required
              field={store.cvs}
              placeholder="e.g., Normal"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="Breasts"
              // required
              field={store.breasts}
              placeholder="e.g., Normal"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="RS"
              // required
              field={store.rs}
              placeholder="e.g., Clear"
            />
            <TextField
              className="col-span-12 md:col-span-2 "
              label="P/A"
              // required
              field={store.pa}
              placeholder="e.g., Soft"
            />

            {/* VE Section */}

            <TextField
              className="col-span-12 md:col-span-2"
              label="VE: V&V"
              // required
              field={store.veVV}
              placeholder="e.g., Normal"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="Cervix"
              // required
              field={store.cervix}
              placeholder="e.g., Closed"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="Uterus"
              // required
              field={store.uterus}
              placeholder="e.g., Anteverted"
            />
            <TextField
              className="col-span-12 md:col-span-2"
              label="Adnexa"
              // required
              field={store.adnexa}
              placeholder="e.g., Normal"
            />
          </div>
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Clinical Assessment Summary
export function ClinicalAssessmentView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Clinical Assessment Summary</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          <TextAreaField
            className="col-span-12  md:col-span-4"
            label="Impression"
            // required
            field={store.impression}
            placeholder="Enter clinical impression"
          />
          <TextAreaField
            className="col-span-12 md:col-span-4"
            label="Risks"
            // required
            field={store.risks}
            placeholder="Enter identified risks"
          />
          <TextAreaField
            className="col-span-12 md:col-span-4"
            label="Doctors Note"
            // required
            field={store.doctorNotes}
            placeholder="Enter doctor's notes"
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Investigations and Prescription
export function InvestigationsView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Investigations and Prescription</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          <TextAreaField
            className="col-span-12 md:col-span-4"
            label="Lab Test"
            // required
            field={store.labTest}
            placeholder="Enter lab tests ordered"
          />
          <TextAreaField
            className="col-span-12 md:col-span-4"
            label="Scans"
            // required
            field={store.scans}
            placeholder="Enter scans ordered"
          />
          <TextAreaField
            className="col-span-12 md:col-span-4"
            label="Prescriptions"
            // required
            field={store.prescriptions}
            placeholder="Enter prescriptions"
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Follow-up Details
export function FollowUpView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Follow-up Details</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          <DateField
            className="col-span-12 md:col-span-6"
            label="Follow-up Date"
            // required
            field={store.followUpDate}
           
          />
          <TextField
            className="col-span-12 md:col-span-6"
            label="Amount to be Collected"
            // required
            field={store.amountToCollect}
            type="number"
            placeholder="Enter amount"
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}