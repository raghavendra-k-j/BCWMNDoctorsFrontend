import { FileText } from "lucide-react";

export default function PatientConsultationFormPage() {
  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-100 rounded-lg">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Consultation Form</h1>
            <p className="text-sm text-gray-600">View your consultation history</p>
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <FileText className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              ✅ Consultation Form Page Loaded Successfully!
            </h2>
            <p className="text-gray-600 mb-4">
              This is a test page for the patient consultation form.
            </p>
            <div className="inline-block bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-left">
              <p className="text-sm font-medium text-blue-900 mb-1">Route Information:</p>
              <p className="text-xs text-blue-700">
                <strong>Path:</strong> /patient/consultation-form
              </p>
              <p className="text-xs text-blue-700">
                <strong>Component:</strong> PatientConsultationFormPage
              </p>
            </div>
          </div>

          {/* Feature List */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Coming Soon:</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold">1</span>
                <div>
                  <p className="font-medium text-gray-900">View Consultation History</p>
                  <p className="text-sm text-gray-600">See all your past consultations and medical records</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold">2</span>
                <div>
                  <p className="font-medium text-gray-900">Download Reports</p>
                  <p className="text-sm text-gray-600">Access and download your consultation reports</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-semibold">3</span>
                <div>
                  <p className="font-medium text-gray-900">Prescription History</p>
                  <p className="text-sm text-gray-600">View all prescribed medications and instructions</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
