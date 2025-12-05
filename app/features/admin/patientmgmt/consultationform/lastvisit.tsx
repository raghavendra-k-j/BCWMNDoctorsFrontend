import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  History,
  AlertCircle,
  Activity,
  Stethoscope,
  ClipboardList,
  TestTube,
  ScanLine,
  Pill,
  FileText,
  MoreHorizontal
} from "lucide-react";
import { cn } from "@/ui/utils/cn";

interface LastVisitStatusProps {
  className?: string;
}

interface LastVisitData {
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
}


const dummyLastVisitData: LastVisitData = {
  lastVisitDate: "14-10-2024",
  visitType: "Online Consultation",
  complaints:
    "Patient reports intermittent chest discomfort, shortness of breath on exertion, and occasional palpitations over the last 2–3 weeks. Symptoms worsen after physical activity and late evenings. Also mentions fatigue, disturbed sleep, and reduced appetite.",
  symptoms:
    "Chest pain (mild to moderate, non-radiating), palpitations occurring mostly at night, exertional breathlessness, fatigue, poor sleep quality, occasional headaches, increased sweating, and a feeling of heaviness after meals.",
  diagnosis:
    "Suspected mild angina with possible underlying hypertension. Differential diagnosis includes anxiety-related symptoms, gastritis-induced chest discomfort, or early-stage cardiac arrhythmia. Initial findings indicate elevated BP and irregular heart rhythm, suggesting a need for further cardiac evaluation.",
  risks:
    "Risk of developing moderate hypertension if left unmanaged. Possible progression to chronic angina. Elevated stress levels may worsen cardiovascular strain. Family history suggests a potential predisposition to coronary artery disease. Requires monitoring for possible arrhythmias or early cardiac complications.",
  planOfManagement:
    "Advised lifestyle modifications including reduced sodium intake, regular aerobic exercise, and stress reduction techniques like deep-breathing exercises or yoga. Recommended maintaining a symptom diary. Prescribed short-term medication to manage symptoms. Scheduled follow-up after 10 days. If symptoms worsen, patient is to report immediately. Long-term plan includes periodic BP monitoring and possible referral to a cardiologist after test results.",
  tests:
    "Complete Blood Count (CBC) to check for anemia; Lipid profile to assess cholesterol levels; Thyroid function test; Fasting blood sugar; ECG (Electrocardiogram) for rhythm analysis; Holter monitoring if palpitations persist; Vitamin D and B12 levels.",
  scans:
    "2D Echocardiogram recommended to evaluate heart structure; Chest X-ray to rule out lung involvement; Stress test advised if ECG indicates abnormal patterns; Consider CT Coronary Angiography if symptoms do not improve within a month.",
  prescriptions:
    "Aspirin 75 mg once daily after food; Metoprolol 25 mg for palpitations; Pantoprazole 40 mg before breakfast to rule out gastritis-related symptoms; Multivitamin supplement daily; ORS hydration as needed. Patient advised to avoid caffeine and heavy meals at night.",
  doctorNotes:
    "Patient appears stressed due to workload and reports poor sleep quality. Vital signs show elevated BP (145/92). Recommended lifestyle correction before initiating long-term medication. Educated about warning signs such as severe chest pain, radiating pain, or fainting. Patient was receptive and agreed to follow suggested plan. Will reassess progress in next visit."
};


export default function LastVisitStatus({ className }: LastVisitStatusProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({});
  const data = dummyLastVisitData;

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className={className}>
      {/* Accordion Header */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3 py-2 flex items-center justify-between hover:bg-gray-50 transition-colors group"
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-purple-100 rounded group-hover:bg-purple-200 transition-colors">
            <History className="h-3.5 w-3.5 text-purple-600" />
          </div>
          <span className="font-semibold text-xs text-gray-900">
            Last Visit Status
          </span>
          <span className="text-xs text-gray-500">
            {data.lastVisitDate} • {data.visitType}
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-gray-600" />
        ) : (
          <ChevronDown className="h-4 w-4 text-gray-600" />
        )}
      </button>

      {/* Accordion Content */}
      {isExpanded && (
        <div className="px-3 py-2 border-t border-gray-200 bg-gray-50/30">
          <div className="space-y-2">
            {/* Clinical Information Grid */}
            <div className="grid grid-cols-1 gap-2">
              {/* Complaints */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <AlertCircle className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                    Complaints
                  </label>
                </div>
                <div className="flex items-center gap-2 pl-4">
                  <p
                    className={cn(
                      "text-gray-800 text-xs leading-relaxed flex-1",
                      !expandedSections.complaints && "line-clamp-1"
                    )}
                    title={data.complaints}
                  >
                    {data.complaints}
                  </p>

                  {data.complaints.length > 60 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("complaints")}
                      className="text-purple-600 hover:text-purple-800 flex-shrink-0"
                      title={
                        expandedSections.complaints ? "Show less" : "Show more"
                      }
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Symptoms */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <Activity className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                    Symptoms
                  </label>
                </div>
                <div className="flex items-center gap-2 pl-4">
                  <p
                    className={cn(
                      "text-gray-800 text-xs leading-relaxed flex-1",
                      !expandedSections.symptoms && "line-clamp-1"
                    )}
                    title={data.symptoms}
                  >
                    {data.symptoms}
                  </p>

                  {data.symptoms.length > 60 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("symptoms")}
                      className="text-purple-600 hover:text-purple-800 flex-shrink-0"
                      title={
                        expandedSections.symptoms ? "Show less" : "Show more"
                      }
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Diagnosis */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <Stethoscope className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                    Diagnosis
                  </label>
                </div>
                <div className="flex items-center gap-2 pl-4">
                  <p
                    className={cn(
                      "text-gray-800 text-xs leading-relaxed flex-1",
                      !expandedSections.diagnosis && "line-clamp-1"
                    )}
                    title={data.diagnosis}
                  >
                    {data.diagnosis}
                  </p>

                  {data.diagnosis.length > 60 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("diagnosis")}
                      className="text-purple-600 hover:text-purple-800 flex-shrink-0"
                      title={
                        expandedSections.diagnosis ? "Show less" : "Show more"
                      }
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Risks */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-red-200">
                  <AlertCircle className="h-3 w-3 text-red-600" />
                  <label className="text-[10px] font-semibold text-red-700 uppercase tracking-wide">
                    Risks
                  </label>
                </div>
                <div className="flex items-center gap-2 pl-4">
                  <p
                    className={cn(
                      "text-gray-800 text-xs leading-relaxed flex-1",
                      !expandedSections.risks && "line-clamp-1"
                    )}
                    title={data.risks}
                  >
                    {data.risks}
                  </p>

                  {data.risks.length > 60 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("risks")}
                      className="text-red-600 hover:text-red-800 flex-shrink-0"
                      title={expandedSections.risks ? "Show less" : "Show more"}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Plan of Management */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <ClipboardList className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                    Plan of Management
                  </label>
                </div>
                <div className="flex items-center gap-2 pl-4">
                  <p
                    className={cn(
                      "text-gray-800 text-xs leading-relaxed flex-1",
                      !expandedSections.planOfManagement && "line-clamp-1"
                    )}
                    title={data.planOfManagement}
                  >
                    {data.planOfManagement}
                  </p>

                  {data.planOfManagement.length > 60 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("planOfManagement")}
                      className="text-purple-600 hover:text-purple-800 flex-shrink-0"
                      title={
                        expandedSections.planOfManagement
                          ? "Show less"
                          : "Show more"
                      }
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Tests */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <TestTube className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                    Tests Prescribed
                  </label>
                </div>
                <div className="flex items-center gap-2 pl-4">
                  <p
                    className={cn(
                      "text-gray-800 text-xs leading-relaxed flex-1",
                      !expandedSections.tests && "line-clamp-1"
                    )}
                    title={data.tests}
                  >
                    {data.tests}
                  </p>

                  {data.tests.length > 60 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("tests")}
                      className="text-purple-600 hover:text-purple-800 flex-shrink-0"
                      title={expandedSections.tests ? "Show less" : "Show more"}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scans */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <ScanLine className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                    Scans/Imaging
                  </label>
                </div>
                <div className="flex items-center gap-2 pl-4">
                  <p
                    className={cn(
                      "text-gray-800 text-xs leading-relaxed flex-1",
                      !expandedSections.scans && "line-clamp-1"
                    )}
                    title={data.scans}
                  >
                    {data.scans}
                  </p>

                  {data.scans.length > 60 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("scans")}
                      className="text-purple-600 hover:text-purple-800 flex-shrink-0"
                      title={expandedSections.scans ? "Show less" : "Show more"}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Prescriptions */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <Pill className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                    Prescriptions
                  </label>
                </div>
                <div className="flex items-center gap-2 pl-4">
                  <p
                    className={cn(
                      "text-gray-800 text-xs leading-relaxed flex-1",
                      !expandedSections.prescriptions && "line-clamp-1"
                    )}
                    title={data.prescriptions}
                  >
                    {data.prescriptions}
                  </p>

                  {data.prescriptions.length > 60 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("prescriptions")}
                      className="text-purple-600 hover:text-purple-800 flex-shrink-0"
                      title={
                        expandedSections.prescriptions
                          ? "Show less"
                          : "Show more"
                      }
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Doctor Notes */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <FileText className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">
                    Doctor Notes
                  </label>
                </div>
                <div className="bg-purple-50 p-2 rounded border border-purple-100 ml-4">
                  <div className="flex items-center gap-2">
                    <p
                      className={cn(
                        "text-gray-800 text-xs leading-relaxed flex-1",
                        !expandedSections.doctorNotes && "line-clamp-1"
                      )}
                      title={data.doctorNotes}
                    >
                      {data.doctorNotes}
                    </p>

                    {data.doctorNotes.length > 60 && (
                      <button
                        type="button"
                        onClick={() => toggleSection("doctorNotes")}
                        className="text-purple-600 hover:text-purple-800 flex-shrink-0"
                        title={
                          expandedSections.doctorNotes
                            ? "Show less"
                            : "Show more"
                        }
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
