import { useState, useEffect } from "react";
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

// API Response Type
interface Investigation {
  investigationId: number;
  test: string | null;
  scans: string | null;
  prescribedAt: string | null;
  testUpdatedStatus: string | null;
  scanUpdatedStatus: string | null;
}

interface LastVisitData {
  visitDate: string | null;
  visitId: number | null;
  complaints: string | null;
  symptoms: string | null;
  diagnosis: string | null;
  risks: string | null;
  planOfManagement: string | null;
  doctorPrivateNotes: string | null;
  tests?: string | null;
  scans?: string | null;
}

interface LastVisitStatusProps {
  className?: string;
  patientId: number;
  visitId: number;
}

export default function LastVisitStatus({
  className,
  patientId,
  visitId
}: LastVisitStatusProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({});
  const [data, setData] = useState<LastVisitData | null>(null);

  // ------------ Fetch API Data ------------
  useEffect(() => {
    async function fetchLastVisit() {
      try {
        const res = await fetch(
          `http://45.194.46.34:20040/dev/api/api/visit-history/${patientId}/${visitId}`
        );
        const apiResponse = await res.json();
        console.log("Last Visit API Response:", apiResponse);
        
        // Extract data from nested structure
        // API returns: { visitHistoryEntity: {...}, prescriptions: [], investigations: [] }
        const visitData = apiResponse.visitHistoryEntity || apiResponse;
        const investigations: Investigation[] = apiResponse.investigations || [];
        
        // Extract test and scans from first investigation (if exists)
        if (investigations.length > 0) {
          visitData.tests = investigations[0].test;
          visitData.scans = investigations[0].scans;
        }
        
        setData(visitData);
      } catch (err) {
        console.error("Error fetching visit history:", err);
      }
    }

    fetchLastVisit();
  }, [patientId, visitId]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (!data) {
    return (
      <div className="text-xs text-gray-500 p-3">Loading last visit...</div>
    );
  }

  // Fallback text if API returns null
  const safe = (val: string | null | undefined) =>
    val && val.trim() !== "" ? val : "No data available";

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

          {/* Show ONLY visitDate + visitId */}
          <span className="text-xs text-purple-700">
            {data.visitDate || "No Date"} • Visit ({data.visitId})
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
            <div className="grid grid-cols-1 gap-4">
              {/* Complaints */}
              <VisitItem
                title="Complaints"
                icon={<AlertCircle className="h-3.5 w-3.5 text-purple-600" />}
                value={safe(data.complaints)}
                sectionKey="complaints"
                expandedSections={expandedSections}
                toggleSection={toggleSection}
              />

              {/* Symptoms */}
              <VisitItem
                title="Symptoms"
                icon={<Activity className="h-3.5 w-3.5 text-purple-600" />}
                value={safe(data.symptoms)}
                sectionKey="symptoms"
                expandedSections={expandedSections}
                toggleSection={toggleSection}
              />

              {/* Diagnosis */}
              <VisitItem
                title="Diagnosis"
                icon={<Stethoscope className="h-3.5 w-3.5 text-purple-600" />}
                value={safe(data.diagnosis)}
                sectionKey="diagnosis"
                expandedSections={expandedSections}
                toggleSection={toggleSection}
              />

              {/* Risks */}
              <VisitItem
                title="Risks"
                icon={<AlertCircle className="h-3.5 w-3.5 text-red-600" />}
                value={safe(data.risks)}
                sectionKey="risks"
                expandedSections={expandedSections}
                toggleSection={toggleSection}
                color="red"
              />

              {/* Plan of Management */}
              <VisitItem
                title="Plan of Management"
                icon={
                  <ClipboardList className="h-3.5 w-3.5 text-purple-600" />
                }
                value={safe(data.planOfManagement)}
                sectionKey="planOfManagement"
                expandedSections={expandedSections}
                toggleSection={toggleSection}
              />

              {/* Doctor Private Notes */}
              <VisitItem
                title="Doctor Notes"
                icon={<FileText className="h-3.5 w-3.5 text-purple-600" />}
                value={safe(data.doctorPrivateNotes)}
                sectionKey="doctorPrivateNotes"
                expandedSections={expandedSections}
                toggleSection={toggleSection}
                highlight
              />

              {/* Lab Tests */}
              {data.tests && (
                <VisitItem
                  title="Lab Tests"
                  icon={<TestTube className="h-3.5 w-3.5 text-blue-600" />}
                  value={safe(data.tests)}
                  sectionKey="tests"
                  expandedSections={expandedSections}
                  toggleSection={toggleSection}
                  color="purple"
                />
              )}

              {/* Scans/Imaging */}
              {data.scans && (
                <VisitItem
                  title="Scans & Imaging"
                  icon={<ScanLine className="h-3.5 w-3.5 text-green-600" />}
                  value={safe(data.scans)}
                  sectionKey="scans"
                  expandedSections={expandedSections}
                  toggleSection={toggleSection}
                  color="purple"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reusable Component for each section */
/* ------------------------------------------------------------------ */

function VisitItem({
  title,
  icon,
  value,
  sectionKey,
  expandedSections,
  toggleSection,
  color = "purple",
  highlight = false
}: {
  title: string;
  icon: React.ReactNode;
  value: string;
  sectionKey: string;
  expandedSections: Record<string, boolean>;
  toggleSection: (key: string) => void;
  color?: "purple" | "red";
  highlight?: boolean;
}) {
  const borderColor =
    color === "red" ? "border-red-200" : "border-purple-200";

  return (
    <div className={`pb-4 border-b ${borderColor}`}>
      <div className={`flex items-center gap-2 mb-2 pb-1 ${borderColor} px-3`}>
        <div className="p-1 bg-purple-100 rounded">{icon}</div>
        <label className="text-xs font-bold text-purple-700 uppercase tracking-wide">
          {title}
        </label>
      </div>

      <div
        className={cn(
          highlight
            ? "bg-purple-50 p-3.5 rounded-lg border border-purple-200 mx-3 shadow-sm"
            : "px-3"
        )}
      >
        <div className="flex items-center gap-2">
          <p
            className={cn(
              "text-gray-800 text-xs leading-relaxed flex-1",
              !expandedSections[sectionKey] && "line-clamp-1"
            )}
          >
            {value}
          </p>

          {value.length > 60 && (
            <button
              type="button"
              onClick={() => toggleSection(sectionKey)}
              className="text-purple-600 hover:text-purple-800 flex-shrink-0"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
