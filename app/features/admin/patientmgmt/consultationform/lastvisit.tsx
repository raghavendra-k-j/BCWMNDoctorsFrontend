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
        className="w-full px-3 py-2.5 flex items-center justify-between bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-150 transition-all duration-200 group border-l-4 border-purple-500 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-purple-200 rounded group-hover:bg-purple-300 transition-colors shadow-sm">
            <History className="h-3.5 w-3.5 text-purple-700" />
          </div>
          <span className="font-semibold text-xs text-purple-900">
            Last Visit Status
          </span>
          <span className="text-xs text-purple-700">
            {data.lastVisitDate} 
            {/* • */}
             {/* {data.visitType} */}
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-purple-700" />
        ) : (
          <ChevronDown className="h-4 w-4 text-purple-700" />
        )}
      </button>

      {/* Accordion Content */}
      {isExpanded && (
        <div className="py-4 border-t border-gray-200 bg-gradient-to-b from-purple-50/30 to-white">
          <div className="space-y-4">
            {/* Clinical Information Grid */}
            <div className="grid grid-cols-1 gap-4">
              {/* Complaints */}
              <div className="pb-4 border-b border-purple-100">
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-purple-200 px-3">
                  <div className="p-1 bg-purple-100 rounded">
                    <AlertCircle className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                    Complaints
                  </label>
                  
                </div>
                <div className="flex items-center gap-2 mt-2 px-3">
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
              <div className="pb-4 border-b border-purple-100">
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-purple-200 px-3">
                  <div className="p-1 bg-purple-100 rounded">
                    <Activity className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                    Symptoms
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-2 px-3">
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
              <div className="pb-4 border-b border-purple-100">
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-purple-200 px-3">
                  <div className="p-1 bg-purple-100 rounded">
                    <Stethoscope className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                    Diagnosis
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-2 px-3">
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
              <div className="pb-4 border-b border-red-100">
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-red-200 px-3">
                  <div className="p-1 bg-red-100 rounded">
                    <AlertCircle className="h-3.5 w-3.5 text-red-600" />
                  </div>
                  <label className="text-xs font-bold text-red-700 uppercase tracking-wide">
                    Risks
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-2 px-3">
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
              <div className="pb-4 border-b border-purple-100">
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-purple-200 px-3">
                  <div className="p-1 bg-purple-100 rounded">
                    <ClipboardList className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                    Plan of Management
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-2 px-3">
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
              <div className="pb-4 border-b border-purple-100">
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-purple-200 px-3">
                  <div className="p-1 bg-purple-100 rounded">
                    <TestTube className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                    Tests Prescribed
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-2 px-3">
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
              <div className="pb-4 border-b border-purple-100">
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-purple-200 px-3">
                  <div className="p-1 bg-purple-100 rounded">
                    <ScanLine className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                    Scans
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-2 px-3">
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
              <div className="pb-4 border-b border-purple-100">
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-purple-200 px-3">
                  <div className="p-1 bg-purple-100 rounded">
                    <Pill className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                    Prescriptions
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-2 px-3">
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
                <div className="flex items-center gap-2 mb-2 pb-1 border-b border-purple-200 px-3">
                  <div className="p-1 bg-purple-100 rounded">
                    <FileText className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                    Doctor Notes
                  </label>
                </div>
                <div className="bg-purple-50 p-3.5 rounded-lg border border-purple-200 mt-2 mx-3 shadow-sm">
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
// import { useState } from "react";
// import {
//   ChevronDown,
//   ChevronUp,
//   History,
//   AlertCircle,
//   Activity,
//   Stethoscope,
//   ClipboardList,
//   TestTube,
//   ScanLine,
//   Pill,
//   FileText,
//   MoreHorizontal
// } from "lucide-react";
// import { cn } from "@/ui/utils/cn";

// interface LastVisitStatusProps {
//   className?: string;
// }

// interface LastVisitData {
//   lastVisitDate: string;
//   visitType: string;
//   complaints: string;
//   symptoms: string;
//   diagnosis: string;
//   risks: string;
//   planOfManagement: string;
//   tests: string;
//   scans: string;
//   prescriptions: string;
//   doctorNotes: string;
// }


// const dummyLastVisitData: LastVisitData = {
//   lastVisitDate: "14-10-2024",
//   visitType: "Online Consultation",
//   complaints:
//     "Patient reports intermittent chest discomfort, shortness of breath on exertion, and occasional palpitations over the last 2–3 weeks. Symptoms worsen after physical activity and late evenings. Also mentions fatigue, disturbed sleep, and reduced appetite.",
//   symptoms:
//     "Chest pain (mild to moderate, non-radiating), palpitations occurring mostly at night, exertional breathlessness, fatigue, poor sleep quality, occasional headaches, increased sweating, and a feeling of heaviness after meals.",
//   diagnosis:
//     "Suspected mild angina with possible underlying hypertension. Differential diagnosis includes anxiety-related symptoms, gastritis-induced chest discomfort, or early-stage cardiac arrhythmia. Initial findings indicate elevated BP and irregular heart rhythm, suggesting a need for further cardiac evaluation.",
//   risks:
//     "Risk of developing moderate hypertension if left unmanaged. Possible progression to chronic angina. Elevated stress levels may worsen cardiovascular strain. Family history suggests a potential predisposition to coronary artery disease. Requires monitoring for possible arrhythmias or early cardiac complications.",
//   planOfManagement:
//     "Advised lifestyle modifications including reduced sodium intake, regular aerobic exercise, and stress reduction techniques like deep-breathing exercises or yoga. Recommended maintaining a symptom diary. Prescribed short-term medication to manage symptoms. Scheduled follow-up after 10 days. If symptoms worsen, patient is to report immediately. Long-term plan includes periodic BP monitoring and possible referral to a cardiologist after test results.",
//   tests:
//     "Complete Blood Count (CBC) to check for anemia; Lipid profile to assess cholesterol levels; Thyroid function test; Fasting blood sugar; ECG (Electrocardiogram) for rhythm analysis; Holter monitoring if palpitations persist; Vitamin D and B12 levels.",
//   scans:
//     "2D Echocardiogram recommended to evaluate heart structure; Chest X-ray to rule out lung involvement; Stress test advised if ECG indicates abnormal patterns; Consider CT Coronary Angiography if symptoms do not improve within a month.",
//   prescriptions:
//     "Aspirin 75 mg once daily after food; Metoprolol 25 mg for palpitations; Pantoprazole 40 mg before breakfast to rule out gastritis-related symptoms; Multivitamin supplement daily; ORS hydration as needed. Patient advised to avoid caffeine and heavy meals at night.",
//   doctorNotes:
//     "Patient appears stressed due to workload and reports poor sleep quality. Vital signs show elevated BP (145/92). Recommended lifestyle correction before initiating long-term medication. Educated about warning signs such as severe chest pain, radiating pain, or fainting. Patient was receptive and agreed to follow suggested plan. Will reassess progress in next visit."
// };


// export default function LastVisitStatus({ className }: LastVisitStatusProps) {
//   const [isExpanded, setIsExpanded] = useState(false);
//   const [expandedSections, setExpandedSections] = useState<
//     Record<string, boolean>
//   >({});
//   const data = dummyLastVisitData;

//   const toggleSection = (section: string) => {
//     setExpandedSections(prev => ({
//       ...prev,
//       [section]: !prev[section]
//     }));
//   };

//   return (
//     <div className={className}>
//       {/* Accordion Header */}
//       <button
//         type="button"
//         onClick={() => setIsExpanded(!isExpanded)}
//         className="w-full px-3 py-2.5 flex items-center justify-between bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-150 transition-all duration-200 group border-l-4 border-purple-500 shadow-sm"
//       >
//         <div className="flex items-center gap-2">
//           <div className="p-1.5 bg-purple-200 rounded group-hover:bg-purple-300 transition-colors shadow-sm">
//             <History className="h-3.5 w-3.5 text-purple-700" />
//           </div>
//           <span className="font-semibold text-xs text-purple-900">
//             Last Visit Status
//           </span>
//           <span className="text-xs text-purple-700">
//             {data.lastVisitDate} • {data.visitType}
//           </span>
//         </div>
//         {isExpanded ? (
//           <ChevronUp className="h-4 w-4 text-purple-700" />
//         ) : (
//           <ChevronDown className="h-4 w-4 text-purple-700" />
//         )}
//       </button>

//       {/* Accordion Content */}
//       {isExpanded && (
//         <div className="py-4 border-t border-gray-200 bg-gradient-to-b from-purple-50/20 to-white">
//           <div className="space-y-4 px-3">
            
//             {/* SECTION 1: Clinical Assessment - Card Group */}
//             <div className="bg-white rounded-lg border border-purple-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
//               <div className="bg-gradient-to-r from-purple-100 to-purple-50 px-3 py-2 border-b border-purple-200">
//                 <h3 className="text-sm font-bold text-purple-800 uppercase tracking-wide flex items-center gap-2">
//                   <Stethoscope className="h-4 w-4" />
//                   Clinical Assessment
//                 </h3>
//               </div>
              
//               <div className="p-3 space-y-3">
//                 {/* Complaints */}
//                 <div className="group">
//                   <div className="flex items-center gap-2 mb-1.5">
//                     <div className="p-1 bg-purple-100 rounded group-hover:bg-purple-200 transition-colors">
//                       <AlertCircle className="h-3 w-3 text-purple-600" />
//                     </div>
//                     <label className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">Complaints</label>
//                   </div>
//                   <div className="flex items-start gap-2 pl-7">
//                     <p
//                       className={cn(
//                         "text-gray-700 text-xs leading-relaxed flex-1",
//                         !expandedSections.complaints && "line-clamp-2"
//                       )}
//                       title={data.complaints}
//                     >
//                       {data.complaints}
//                     </p>
//                     {data.complaints.length > 60 && (
//                       <button
//                         type="button"
//                         onClick={() => toggleSection("complaints")}
//                         className="p-1 text-purple-600 hover:text-white hover:bg-purple-600 rounded-full transition-all flex-shrink-0"
//                         title={expandedSections.complaints ? "Show less" : "Show more"}
//                       >
//                         <MoreHorizontal className="h-3.5 w-3.5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* Symptoms */}
//                 <div className="group pt-2 border-t border-purple-100">
//                   <div className="flex items-center gap-2 mb-1.5">
//                     <div className="p-1 bg-purple-100 rounded group-hover:bg-purple-200 transition-colors">
//                       <Activity className="h-3 w-3 text-purple-600" />
//                     </div>
//                     <label className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">Symptoms</label>
//                   </div>
//                   <div className="flex items-start gap-2 pl-7">
//                     <p
//                       className={cn(
//                         "text-gray-700 text-xs leading-relaxed flex-1",
//                         !expandedSections.symptoms && "line-clamp-2"
//                       )}
//                       title={data.symptoms}
//                     >
//                       {data.symptoms}
//                     </p>
//                     {data.symptoms.length > 60 && (
//                       <button
//                         type="button"
//                         onClick={() => toggleSection("symptoms")}
//                         className="p-1 text-purple-600 hover:text-white hover:bg-purple-600 rounded-full transition-all flex-shrink-0"
//                         title={expandedSections.symptoms ? "Show less" : "Show more"}
//                       >
//                         <MoreHorizontal className="h-3.5 w-3.5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* Diagnosis */}
//                 <div className="group pt-2 border-t border-purple-100">
//                   <div className="flex items-center gap-2 mb-1.5">
//                     <div className="p-1 bg-purple-100 rounded group-hover:bg-purple-200 transition-colors">
//                       <Stethoscope className="h-3 w-3 text-purple-600" />
//                     </div>
//                     <label className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">Diagnosis</label>
//                   </div>
//                   <div className="flex items-start gap-2 pl-7">
//                     <p
//                       className={cn(
//                         "text-gray-700 text-xs leading-relaxed flex-1",
//                         !expandedSections.diagnosis && "line-clamp-2"
//                       )}
//                       title={data.diagnosis}
//                     >
//                       {data.diagnosis}
//                     </p>
//                     {data.diagnosis.length > 60 && (
//                       <button
//                         type="button"
//                         onClick={() => toggleSection("diagnosis")}
//                         className="p-1 text-purple-600 hover:text-white hover:bg-purple-600 rounded-full transition-all flex-shrink-0"
//                         title={expandedSections.diagnosis ? "Show less" : "Show more"}
//                       >
//                         <MoreHorizontal className="h-3.5 w-3.5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* Risks */}
//                 <div className="group pt-2 border-t border-red-100 bg-red-50/30 -mx-3 px-3 pb-2 rounded-b-lg">
//                   <div className="flex items-center gap-2 mb-1.5 pt-2">
//                     <div className="p-1 bg-red-100 rounded group-hover:bg-red-200 transition-colors">
//                       <AlertCircle className="h-3 w-3 text-red-600" />
//                     </div>
//                     <label className="text-[11px] font-bold text-red-700 uppercase tracking-wide">Risks & Warnings</label>
//                   </div>
//                   <div className="flex items-start gap-2 pl-7">
//                     <p
//                       className={cn(
//                         "text-gray-700 text-xs leading-relaxed flex-1",
//                         !expandedSections.risks && "line-clamp-2"
//                       )}
//                       title={data.risks}
//                     >
//                       {data.risks}
//                     </p>
//                     {data.risks.length > 60 && (
//                       <button
//                         type="button"
//                         onClick={() => toggleSection("risks")}
//                         className="p-1 text-red-600 hover:text-white hover:bg-red-600 rounded-full transition-all flex-shrink-0"
//                         title={expandedSections.risks ? "Show less" : "Show more"}
//                       >
//                         <MoreHorizontal className="h-3.5 w-3.5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* SECTION 2: Treatment Plan - Card Group */}
//             <div className="bg-white rounded-lg border border-blue-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
//               <div className="bg-gradient-to-r from-blue-100 to-blue-50 px-3 py-2 border-b border-blue-200">
//                 <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide flex items-center gap-2">
//                   <ClipboardList className="h-4 w-4" />
//                   Treatment Plan
//                 </h3>
//               </div>
              
//               <div className="p-3 space-y-3">
//                 {/* Plan of Management */}
//                 <div className="group">
//                   <div className="flex items-center gap-2 mb-1.5">
//                     <div className="p-1 bg-blue-100 rounded group-hover:bg-blue-200 transition-colors">
//                       <ClipboardList className="h-3 w-3 text-blue-600" />
//                     </div>
//                     <label className="text-[11px] font-bold text-blue-700 uppercase tracking-wide">Management Plan</label>
//                   </div>
//                   <div className="flex items-start gap-2 pl-7">
//                     <p
//                       className={cn(
//                         "text-gray-700 text-xs leading-relaxed flex-1",
//                         !expandedSections.planOfManagement && "line-clamp-2"
//                       )}
//                       title={data.planOfManagement}
//                     >
//                       {data.planOfManagement}
//                     </p>
//                     {data.planOfManagement.length > 60 && (
//                       <button
//                         type="button"
//                         onClick={() => toggleSection("planOfManagement")}
//                         className="p-1 text-blue-600 hover:text-white hover:bg-blue-600 rounded-full transition-all flex-shrink-0"
//                         title={expandedSections.planOfManagement ? "Show less" : "Show more"}
//                       >
//                         <MoreHorizontal className="h-3.5 w-3.5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* Prescriptions */}
//                 <div className="group pt-2 border-t border-blue-100">
//                   <div className="flex items-center gap-2 mb-1.5">
//                     <div className="p-1 bg-blue-100 rounded group-hover:bg-blue-200 transition-colors">
//                       <Pill className="h-3 w-3 text-blue-600" />
//                     </div>
//                     <label className="text-[11px] font-bold text-blue-700 uppercase tracking-wide">Prescriptions</label>
//                   </div>
//                   <div className="flex items-start gap-2 pl-7">
//                     <p
//                       className={cn(
//                         "text-gray-700 text-xs leading-relaxed flex-1",
//                         !expandedSections.prescriptions && "line-clamp-2"
//                       )}
//                       title={data.prescriptions}
//                     >
//                       {data.prescriptions}
//                     </p>
//                     {data.prescriptions.length > 60 && (
//                       <button
//                         type="button"
//                         onClick={() => toggleSection("prescriptions")}
//                         className="p-1 text-blue-600 hover:text-white hover:bg-blue-600 rounded-full transition-all flex-shrink-0"
//                         title={expandedSections.prescriptions ? "Show less" : "Show more"}
//                       >
//                         <MoreHorizontal className="h-3.5 w-3.5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* SECTION 3: Medical Records - Card Group */}
//             <div className="bg-white rounded-lg border border-green-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
//               <div className="bg-gradient-to-r from-green-100 to-green-50 px-3 py-2 border-b border-green-200">
//                 <h3 className="text-sm font-bold text-green-800 uppercase tracking-wide flex items-center gap-2">
//                   <TestTube className="h-4 w-4" />
//                   Medical Records
//                 </h3>
//               </div>
              
//               <div className="p-3 space-y-3">
//                 {/* Tests */}
//                 <div className="group">
//                   <div className="flex items-center gap-2 mb-1.5">
//                     <div className="p-1 bg-green-100 rounded group-hover:bg-green-200 transition-colors">
//                       <TestTube className="h-3 w-3 text-green-600" />
//                     </div>
//                     <label className="text-[11px] font-bold text-green-700 uppercase tracking-wide">Tests Prescribed</label>
//                   </div>
//                   <div className="flex items-start gap-2 pl-7">
//                     <p
//                       className={cn(
//                         "text-gray-700 text-xs leading-relaxed flex-1",
//                         !expandedSections.tests && "line-clamp-2"
//                       )}
//                       title={data.tests}
//                     >
//                       {data.tests}
//                     </p>
//                     {data.tests.length > 60 && (
//                       <button
//                         type="button"
//                         onClick={() => toggleSection("tests")}
//                         className="p-1 text-green-600 hover:text-white hover:bg-green-600 rounded-full transition-all flex-shrink-0"
//                         title={expandedSections.tests ? "Show less" : "Show more"}
//                       >
//                         <MoreHorizontal className="h-3.5 w-3.5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* Scans */}
//                 <div className="group pt-2 border-t border-green-100">
//                   <div className="flex items-center gap-2 mb-1.5">
//                     <div className="p-1 bg-green-100 rounded group-hover:bg-green-200 transition-colors">
//                       <ScanLine className="h-3 w-3 text-green-600" />
//                     </div>
//                     <label className="text-[11px] font-bold text-green-700 uppercase tracking-wide">Scans/Imaging</label>
//                   </div>
//                   <div className="flex items-start gap-2 pl-7">
//                     <p
//                       className={cn(
//                         "text-gray-700 text-xs leading-relaxed flex-1",
//                         !expandedSections.scans && "line-clamp-2"
//                       )}
//                       title={data.scans}
//                     >
//                       {data.scans}
//                     </p>
//                     {data.scans.length > 60 && (
//                       <button
//                         type="button"
//                         onClick={() => toggleSection("scans")}
//                         className="p-1 text-green-600 hover:text-white hover:bg-green-600 rounded-full transition-all flex-shrink-0"
//                         title={expandedSections.scans ? "Show less" : "Show more"}
//                       >
//                         <MoreHorizontal className="h-3.5 w-3.5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* SECTION 4: Doctor Notes - Special Card */}
//             <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg border-2 border-amber-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
//               <div className="bg-gradient-to-r from-amber-100 to-amber-50 px-3 py-2 border-b-2 border-amber-200">
//                 <h3 className="text-sm font-bold text-amber-800 uppercase tracking-wide flex items-center gap-2">
//                   <FileText className="h-4 w-4" />
//                   Doctor's Notes
//                 </h3>
//               </div>
              
//               <div className="p-3">
//                 <div className="flex items-start gap-2">
//                   <p
//                     className={cn(
//                       "text-gray-700 text-xs leading-relaxed flex-1 font-medium",
//                       !expandedSections.doctorNotes && "line-clamp-3"
//                     )}
//                     title={data.doctorNotes}
//                   >
//                     {data.doctorNotes}
//                   </p>
//                   {data.doctorNotes.length > 60 && (
//                     <button
//                       type="button"
//                       onClick={() => toggleSection("doctorNotes")}
//                       className="p-1 text-amber-600 hover:text-white hover:bg-amber-600 rounded-full transition-all flex-shrink-0"
//                       title={expandedSections.doctorNotes ? "Show less" : "Show more"}
//                     >
//                       <MoreHorizontal className="h-3.5 w-3.5" />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>

//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


