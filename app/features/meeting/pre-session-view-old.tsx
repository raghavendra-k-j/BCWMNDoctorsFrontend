import { useState, useEffect } from "react";
import { useMeetingStore } from "./context";
import { PreSessionCameraPreview } from "./components/pre-session-camera-preview";
import { PreSessionCheckPanel } from "./components/pre-session-check-panel";
import { AppointmentSummary } from "./components/appointment-summary";
import { hasCompletedPreJoinChecks, savePreJoinChecksCompleted } from "./pre-join-storage";

type ViewState = 'checks' | 'appointment';

export function PreSessionView() {
    const meetingStore = useMeetingStore();
    const [permission, setPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
    const [viewState, setViewState] = useState<ViewState>('checks');

    // Check if user has already completed checks
    useEffect(() => {
        const completed = hasCompletedPreJoinChecks();
        if (completed) {
            setViewState('appointment');
        }
    }, []);

    const handlePermissionChange = (type: 'camera' | 'mic', status: 'granted' | 'denied') => {
        if (type === 'camera') {
            setPermission(status);
        }
    };

    const handleChecksComplete = () => {
        // Save completion to localStorage
        savePreJoinChecksCompleted(true, true, true);
        // Transition to appointment details
        setViewState('appointment');
    };

    const handleJoinMeeting = () => {
        meetingStore.sessionStore.joinMeeting();
    };

    return (
        <div className="meeting-root min-h-screen w-full bg-black text-white p-3 lg:p-6 flex items-center justify-center">
            <div className="w-full max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
                {/* Left Column: Camera Preview (7 cols) */}
                <div className="lg:col-span-7 w-full order-1">
                    <PreSessionCameraPreview
                        permission={permission}
                        onGrantPermission={() => setPermission('granted')}
                    />
                </div>

                {/* Right Column: Auto-check Panel or Appointment Details (5 cols) */}
                <div className="lg:col-span-5 w-full order-2">
                    {viewState === 'checks' ? (
                        <PreSessionCheckPanel
                            onComplete={handleChecksComplete}
                            onPermissionChange={handlePermissionChange}
                        />
                    ) : (
                        <AppointmentSummary
                            meetingDetails={meetingStore.meetingDetails}
                            onJoinMeeting={handleJoinMeeting}
                            isJoining={meetingStore.sessionStore.joinState.isLoading}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
