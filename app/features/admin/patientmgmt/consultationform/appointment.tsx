import { useState } from "react";
import { ChevronDown, ChevronUp, Calendar, Clock, FileText, CreditCard, Paperclip, MessageSquare } from "lucide-react";
import { cn } from "@/ui/utils/cn";
// import { formatDate } from "@/lib/date-utils";

interface AppointmentDetailsProps {
  className?: string;
}

interface AppointmentData {
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
  reasonForConsultation: string;
  paymentStatus: string;
  attachedReports: { name: string; url: string }[];
}

// Dummy data
const dummyAppointmentData: AppointmentData = {
  appointmentDate: "26-11-2024",
  appointmentTime: "10:30 AM",
  appointmentType: "Follow-up",
  reasonForConsultation: "Follow-up consultation for migraine management and medication review",
  paymentStatus: "Paid",
  attachedReports: [
    { name: "Blood_Test_Report.pdf", url: "#" },
    { name: "CT_Scan_Results.pdf", url: "#" }
  ]
};

export default function AppointmentDetails({ className }: AppointmentDetailsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const data = dummyAppointmentData;

  const getPaymentStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "text-green-700 bg-green-100 border-green-200";
      case "pending":
        return "text-yellow-700 bg-yellow-100 border-yellow-200";
      case "failed":
        return "text-red-700 bg-red-100 border-red-200";
      default:
        return "text-gray-700 bg-gray-100 border-gray-200";
    }
  };

  return (
    <div className={cn("border border-gray-200 rounded-lg bg-white shadow-sm", className)}>
      {/* Accordion Header */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3 py-2 flex items-center justify-between hover:bg-gray-50 transition-colors group"
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-100 rounded group-hover:bg-blue-200 transition-colors">
            <Calendar className="h-3.5 w-3.5 text-blue-600" />
          </div>
          <span className="font-semibold text-xs text-gray-900">Appointment Details</span>
          <span className="text-xs text-gray-500">
            {data.appointmentDate} • {data.appointmentTime}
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
            {/* Main Grid - 3 Columns Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Left Column - Appointment Details */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {/* Date and Time */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-blue-200">
                      <Calendar className="h-3 w-3 text-blue-600" />
                      <label className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide">Date</label>
                    </div>
                    <span className="text-xs text-gray-800 pl-4 block mt-1">{data.appointmentDate}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-blue-200">
                      <Clock className="h-3 w-3 text-blue-600" />
                      <label className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide">Time</label>
                    </div>
                    <span className="text-xs text-gray-800 pl-4 block mt-1">{data.appointmentTime}</span>
                  </div>

                  {/* Type and Payment */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-blue-200">
                      <FileText className="h-3 w-3 text-blue-600" />
                      <label className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide">Type</label>
                    </div>
                    <span className="text-xs text-gray-800 pl-4 block mt-1">{data.appointmentType}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-1 pb-0.5 border-b border-blue-200">
                      <CreditCard className="h-3 w-3 text-blue-600" />
                      <label className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide">Payment</label>
                    </div>
                    <div className="pl-4 mt-1">
                      <span className={cn("inline-flex px-2 py-0.5 rounded text-[10px] font-semibold border", getPaymentStatusColor(data.paymentStatus))}>
                        {data.paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Middle Column - Reason */}
              <div>
                <div className="flex items-center gap-1.5 mb-1.5 pb-0.5 border-b border-blue-200">
                  <MessageSquare className="h-3 w-3 text-blue-600" />
                  <label className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide">Reason</label>
                </div>
                <div className="pl-4 mt-1">
                  <p className="text-gray-800 text-xs leading-relaxed">{data.reasonForConsultation}</p>
                </div>
              </div>

              {/* Right Column - Reports */}
              <div>
                <div className="flex items-center gap-1.5 mb-1.5 pb-0.5 border-b border-blue-200">
                  <Paperclip className="h-3 w-3 text-blue-600" />
                  <label className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide">Reports</label>
                </div>
                {data.attachedReports.length > 0 ? (
                  <div className="pl-4 mt-1 space-y-1.5">
                    {data.attachedReports.map((report, index) => (
                      <a
                        key={index}
                        href={report.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded text-[10px] font-medium hover:bg-blue-100 transition-all border border-blue-200 w-full"
                      >
                        <Paperclip className="h-2.5 w-2.5 flex-shrink-0" />
                        <span className="truncate">{report.name}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-xs pl-4 mt-1 italic">No reports attached</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}