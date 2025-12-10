import { Navigate } from "react-router-dom";
import { useSessionStore } from "@/features/session/context";

export default function PatientConsultationFormPage() {
  const sessionStore = useSessionStore();
  
  // Get the patient ID from the session
  // HARDCODED for testing - replace with: const patientId = sessionStore.patientUser?.id;
  const patientId = 1001202512098;
// const patientId = sessionStore.patientUser?.id;

  if (!patientId) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <h2 className="text-lg font-semibold text-yellow-900 mb-2">
              Patient ID Not Found
            </h2>
            <p className="text-sm text-yellow-700">
              Please log in to view your consultation history.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Redirect to the route with patientId parameter
  // This ensures the URL matches what ConsultationFormPage expects
  return <Navigate to={`/patient/consultation-form/${patientId}`} replace />;
}
