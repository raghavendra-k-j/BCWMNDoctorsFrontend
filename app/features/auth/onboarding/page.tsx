import { useSessionStore } from "@/features/session/context";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { Center } from "@/ui/components/center";
import { useEffect } from "react";
import { useNavigate } from "react-router";

export default function OnboardingPage() {
    const session = useSessionStore();
    const navigate = useNavigate();

    useEffect(() => {
        // If user is logged in and setup is completed, redirect to home
        if (session.isLoggedIn && session.currentUser.isSetupCompleted) {
            const homePath = session.currentUser.isStaff ? adminHomeRoute : patientHomePageRoute;
            navigate(homePath, { replace: true });
        }
    }, [session, navigate]);

    return (
        <Center>
            <div className="text-center p-8 bg-white rounded-lg shadow-sm border border-gray-100">
                <h1 className="text-2xl font-semibold text-gray-800 mb-2">Onboarding Incomplete</h1>
                <p className="text-gray-600">Your onboarding is not completed yet. Please wait for the setup to be finalized.</p>
            </div>
        </Center>
    );
}
