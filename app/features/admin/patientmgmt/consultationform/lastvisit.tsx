import { useState } from "react";
import { ChevronDown, ChevronUp, History, AlertCircle, Activity, Stethoscope, ClipboardList, TestTube, ScanLine, Pill, FileText } from "lucide-react";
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

// Dummy data
const dummyLastVisitData: LastVisitData = {
  lastVisitDate: "26-11-2024",
  visitType: "Online",
  complaints: "Persistent headache and dizziness for 3 days",
  symptoms: "Severe headache, dizziness, nausea, sensitivity to light",
  diagnosis: "Migraine with aura, likely stress-induced",
  risks: "Potential for chronic migraine if not managed properly",
  planOfManagement: "Pain management, stress reduction techniques, lifestyle modifications",
  tests: "Complete Blood Count (CBC), Blood pressure monitoring",
  scans: "CT scan if symptoms persist beyond 2 weeks",
  prescriptions: "Sumatriptan 50mg as needed, Paracetamol 500mg for mild pain",
  doctorNotes: "Patient reports increased work stress. Advised to maintain sleep schedule and hydration."
};

export default function LastVisitStatus({ className }: LastVisitStatusProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const data = dummyLastVisitData;

  return (
    <div className={cn("border border-gray-200 rounded-lg bg-white shadow-sm", className)}>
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
          <span className="font-semibold text-xs text-gray-900">Last Visit Status</span>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {/* Complaints */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <AlertCircle className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">Complaints</label>
                </div>
                <p className="text-gray-800 text-xs leading-relaxed pl-4">{data.complaints}</p>
              </div>

              {/* Symptoms */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <Activity className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">Symptoms</label>
                </div>
                <p className="text-gray-800 text-xs leading-relaxed pl-4">{data.symptoms}</p>
              </div>

              {/* Diagnosis */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <Stethoscope className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">Diagnosis</label>
                </div>
                <p className="text-gray-800 text-xs leading-relaxed pl-4">{data.diagnosis}</p>
              </div>

              {/* Risks */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-red-200">
                  <AlertCircle className="h-3 w-3 text-red-600" />
                  <label className="text-[10px] font-semibold text-red-700 uppercase tracking-wide">Risks</label>
                </div>
                <p className="text-gray-800 text-xs leading-relaxed pl-4">{data.risks}</p>
              </div>

              {/* Plan of Management */}
              <div className="md:col-span-2">
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <ClipboardList className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">Plan of Management</label>
                </div>
                <p className="text-gray-800 text-xs leading-relaxed pl-4">{data.planOfManagement}</p>
              </div>

              {/* Tests Prescribed */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <TestTube className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">Tests Prescribed</label>
                </div>
                <p className="text-gray-800 text-xs leading-relaxed pl-4">{data.tests}</p>
              </div>

              {/* Scans/Imaging */}
              <div>
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <ScanLine className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">Scans/Imaging</label>
                </div>
                <p className="text-gray-800 text-xs leading-relaxed pl-4">{data.scans}</p>
              </div>

              {/* Prescriptions */}
              <div className="md:col-span-2">
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <Pill className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">Prescriptions</label>
                </div>
                <p className="text-gray-800 text-xs leading-relaxed pl-4">{data.prescriptions}</p>
              </div>

              {/* Doctor Notes */}
              <div className="md:col-span-2">
                <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-purple-200">
                  <FileText className="h-3 w-3 text-purple-600" />
                  <label className="text-[10px] font-semibold text-purple-700 uppercase tracking-wide">Doctor Notes</label>
                </div>
                <div className="bg-purple-50 p-2 rounded border border-purple-100 ml-4">
                  <p className="text-gray-800 text-xs leading-relaxed">
                    {data.doctorNotes}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}