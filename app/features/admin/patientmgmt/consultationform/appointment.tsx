import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Calendar, Clock, FileText, CreditCard, Paperclip, MessageSquare, MoreHorizontal } from "lucide-react";
import { cn } from "@/ui/utils/cn";

interface AppointmentDetailsProps {
  className?: string;
  patientId?: number;
}

interface AppointmentData {
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
  reasonForConsultation: string;
  paymentStatus: string;
  attachedReports: { name: string; url: string }[];
}

// API Response interface based on the image
interface ApiAppointmentResponse {
  appointmentId: number;
  patientId: number;
  aptDate: string; // Format: "2024-12-05"
  status: string;
  startTime: string; // Format: "INITIATED"
  consultationType: string; // Format: "In-Clinic Consultation"
  amount: number;
  paymentStatus: string; // Format: "INITIATED"
}

const API_BASE_URL = "http://45.194.46.34:20040/dev/api/api";

// Dummy data for fields not provided by API
const dummyReasonForConsultation = "Patient presenting for comprehensive follow-up consultation regarding chronic migraine management and ongoing medication review. Previous treatment included prophylactic medications (Topiramate 100mg daily) and acute treatment protocols (Sumatriptan 50mg as needed). Patient reports moderate improvement in frequency but continues to experience severe episodes 2-3 times per week, particularly during high-stress periods at work. Associated symptoms include photophobia, phonophobia, nausea, and occasional visual auras. Patient also mentions sleep disturbances and requests evaluation for potential sleep-related triggers. Family history significant for migraines (mother and maternal grandmother). Current lifestyle factors include irregular sleep schedule, high caffeine intake (4-5 cups daily), and limited physical activity. Patient interested in discussing alternative treatment options including CGRP inhibitors, Botox therapy, and comprehensive lifestyle modification strategies. Also requesting referral to neurologist for specialized evaluation and consideration of advanced imaging studies.";

const dummyAttachedReports = [
  { name: "Blood_Test_Report_Complete_Metabolic_Panel.pdf", url: "#" },
  { name: "CT_Scan_Brain_Results_2024.pdf", url: "#" },
  { name: "MRI_Report_Detailed_Analysis.pdf", url: "#" },
  { name: "Previous_Consultation_Notes_Jan2024.pdf", url: "#" },
  { name: "Medication_History_Full_Record.pdf", url: "#" },
  { name: "Lab_Results_Thyroid_Function_Test.pdf", url: "#" },
  { name: "Cardiology_Clearance_Letter.pdf", url: "#" },
  { name: "Allergy_Test_Results_Comprehensive.pdf", url: "#" }
];

export default function AppointmentDetails({ className, patientId }: AppointmentDetailsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showFullReason, setShowFullReason] = useState(false);
  const [data, setData] = useState<AppointmentData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  console.log("AppointmentDetails rendered with patientId:", patientId);

  useEffect(() => {
    console.log("useEffect triggered, patientId:", patientId);
    if (patientId) {
      fetchAppointmentDetails(patientId);
    } else {
      console.warn("No patientId provided to AppointmentDetails");
    }
  }, [patientId]);

  const fetchAppointmentDetails = async (patId: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/visit-history/appointment/${patId}`,
        {
          method: "GET",
          headers: {
            accept: "*/*"
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch appointment details: ${response.status}`);
      }

      const apiData: ApiAppointmentResponse = await response.json();
      console.log("=== Appointment API Response ===");
      console.log("Raw API Data:", apiData);
      console.log("API Response Keys:", Object.keys(apiData));
      console.log("apiData.aptDate:", apiData.aptDate);

      // Format date using the same approach as in columtable.tsx
      const formatDate = (dateStr: string) => {
        if (!dateStr) return "-";
        try {
          const date = new Date(dateStr);
          return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
        } catch (error) {
          console.error("Error formatting date:", error);
          return "-";
        }
      };

      // Map API response to AppointmentData
      const mappedData: AppointmentData = {
        appointmentDate: formatDate(apiData.aptDate),
        appointmentTime: apiData.startTime || "-",
        appointmentType: apiData.consultationType || "-",
        paymentStatus: apiData.paymentStatus || "-",
        // Fields not provided by API - use dummy data
        reasonForConsultation: dummyReasonForConsultation,
        attachedReports: dummyAttachedReports
      };

      console.log("Mapped Data:", mappedData);
      console.log("Formatted Date:", mappedData.appointmentDate);
      
      setData(mappedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch appointment details");
      console.error("Error fetching appointment details:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
      case "completed":
        return "text-green-700 bg-green-100 border-green-200";
      case "pending":
      case "initiated":
        return "text-yellow-700 bg-yellow-100 border-yellow-200";
      case "failed":
        return "text-red-700 bg-red-100 border-red-200";
      default:
        return "text-gray-700 bg-gray-100 border-gray-200";
    }
  };

  // Show loading or error state
  if (isLoading) {
    return (
      <div className="px-3 py-2.5 bg-blue-50 border-l-4 border-blue-500">
        <span className="text-xs text-blue-700">Loading appointment details...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-3 py-2.5 bg-red-50 border-l-4 border-red-500">
        <span className="text-xs text-red-700">Error: {error}</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="px-3 py-2.5 bg-gray-50 border-l-4 border-gray-500">
        <span className="text-xs text-gray-700">No appointment data available</span>
      </div>
    );
  }

  return (
    <div>
      {/* Accordion Header */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3 py-2.5 flex items-center justify-between bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-150 transition-all duration-200 group border-l-4 border-blue-500 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-200 rounded group-hover:bg-blue-300 transition-colors shadow-sm">
            <Calendar className="h-3.5 w-3.5 text-blue-700" />
          </div>
          <span className="font-semibold text-xs text-blue-900">Appointment Details</span>
          <span className="text-xs text-blue-700">
            {data.appointmentDate || '-'} • {data.appointmentTime || '-'}
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-blue-700" />
        ) : (
          <ChevronDown className="h-4 w-4 text-blue-700" />
        )}
      </button>

      {/* Accordion Content */}
      {isExpanded && (
        <div className="py-4 border-t border-gray-200 bg-gradient-to-b from-blue-50/30 to-white">
          <div className="space-y-4">
            {/* Enhanced Info Cards Grid */}
            <div className="px-3 grid grid-cols-2 gap-3">
              {/* Date Card */}
              <div className="flex items-center gap-2 p-2.5 bg-white rounded-lg border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="p-1.5 bg-blue-100 rounded-md">
                  <Calendar className="h-3.5 w-3.5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-medium text-blue-600 uppercase tracking-wide">Date</div>
                  <div className="text-xs font-semibold text-gray-800 truncate">{data.appointmentDate}</div>
                </div>
              </div>

              {/* Time Card */}
              <div className="flex items-center gap-2 p-2.5 bg-white rounded-lg border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="p-1.5 bg-blue-100 rounded-md">
                  <Clock className="h-3.5 w-3.5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-medium text-blue-600 uppercase tracking-wide">Time</div>
                  <div className="text-xs font-semibold text-gray-800 truncate">{data.appointmentTime}</div>
                </div>
              </div>

              {/* Type Card */}
              <div className="flex items-center gap-2 p-2.5 bg-white rounded-lg border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="p-1.5 bg-blue-100 rounded-md">
                  <FileText className="h-3.5 w-3.5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-medium text-blue-600 uppercase tracking-wide">Type</div>
                  <div className="text-xs font-semibold text-gray-800 truncate">{data.appointmentType}</div>
                </div>
              </div>

              {/* Payment Card */}
              <div className="flex items-center gap-2 p-2.5 bg-white rounded-lg border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="p-1.5 bg-blue-100 rounded-md">
                  <CreditCard className="h-3.5 w-3.5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-medium text-blue-600 uppercase tracking-wide">Payment</div>
                  <div className={cn("inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border mt-0.5", getPaymentStatusColor(data.paymentStatus))}>
                    {data.paymentStatus}
                  </div>
                </div>
              </div>
            </div>

            {/* Reason Section - Enhanced */}
            <div className="border-t border-blue-100 pt-3">
              <div className="flex items-center gap-2 mb-2 px-3">
                <div className="p-1 bg-blue-100 rounded">
                  <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
                </div>
                <label className="text-xs font-bold text-blue-700 uppercase tracking-wide">Reason for Consultation</label>
              </div>
              <div className="px-3">
                <div className="bg-white p-3 rounded-lg border border-blue-100 shadow-sm">
                  <div className="flex items-start gap-2">
                    <p 
                      className={cn(
                        "text-gray-700 text-xs leading-relaxed flex-1",
                        !showFullReason && "line-clamp-3"
                      )}
                      title={data.reasonForConsultation}
                    >
                      {data.reasonForConsultation}
                    </p>
                    
                    {data.reasonForConsultation.length > 150 && (
                      <button
                        type="button"
                        onClick={() => setShowFullReason(!showFullReason)}
                        className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors flex-shrink-0"
                        title={showFullReason ? "Show less" : "Show more"}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Reports Section - Enhanced */}
            {data.attachedReports.length > 0 && (
              <div className="border-t border-blue-100 pt-3">
                <div className="flex items-center gap-2 mb-2 px-3">
                  <div className="p-1 bg-blue-100 rounded">
                    <Paperclip className="h-3.5 w-3.5 text-blue-600" />
                  </div>
                  <label className="text-xs font-bold text-blue-700 uppercase tracking-wide">Attached Reports</label>
                  <span className="ml-auto text-[10px] font-semibold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                    {data.attachedReports.length}
                  </span>
                </div>
                <div className="px-3 grid grid-cols-3 gap-2">
                  {data.attachedReports.map((report, index) => (
                    <a
                      key={index}
                      href={report.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-1.5 px-2.5 py-2 bg-white text-blue-700 rounded-lg text-[10px] font-medium hover:bg-blue-50 hover:shadow-md transition-all border border-blue-200 hover:border-blue-300"
                    >
                      <Paperclip className="h-3 w-3 flex-shrink-0 group-hover:rotate-12 transition-transform" />
                      <span className="truncate flex-1">{report.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
