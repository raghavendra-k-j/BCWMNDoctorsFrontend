import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useMeetingStore } from "./context";
import { hasCompletedPreJoinChecks, savePreJoinChecksCompleted } from "./pre-join-storage";
import { AppointmentDetailsView } from "./components/appointment-details-view";
import { CameraCheckView } from "./components/camera-check-view";
import { MicrophoneCheckView } from "./components/microphone-check-view";
import { InternetCheckView } from "./components/internet-check-view";

type ViewState = 'appointment_details' | 'check_camera' | 'check_microphone' | 'check_internet';
type TestStatus = 'not_started' | 'in_progress' | 'completed';

export function PreSessionView() {
    const meetingStore = useMeetingStore();
    const meetingDetails = meetingStore.meetingDetails;

    const [viewState, setViewState] = useState<ViewState>('appointment_details');
    const [testStatus, setTestStatus] = useState<TestStatus>('not_started');

    const [cameraPermission, setCameraPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
    const [micPermission, setMicPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    const durationMinutes = Math.round((meetingDetails.endsAt.getTime() - meetingDetails.startsAt.getTime()) / (1000 * 60));

    // Check localStorage on mount
    useEffect(() => {
        const completed = hasCompletedPreJoinChecks();
        if (completed) {
            setTestStatus('completed');
            setCameraPermission('granted');
            setMicPermission('granted');
        }
    }, []);

    // Handlers
    const handleStartCheck = () => {
        setTestStatus('in_progress');
        setViewState('check_camera');
    };

    const handleRerunCheck = () => {
        setTestStatus('in_progress');
        setCameraPermission('prompt');
        setMicPermission('prompt');
        setViewState('check_camera');
    };

    const handleCameraNext = () => {
        setViewState('check_microphone');
    };

    const handleCameraBack = () => {
        setTestStatus('not_started');
        setViewState('appointment_details');
    };

    const handleMicNext = () => {
        setViewState('check_internet');
    };

    const handleMicBack = () => {
        setViewState('check_camera');
    };

    const handleInternetComplete = () => {
        // Save to localStorage
        savePreJoinChecksCompleted(
            cameraPermission === 'granted',
            micPermission === 'granted',
            true
        );
        setTestStatus('completed');
        // Directly join meeting
        meetingStore.sessionStore.joinMeeting();
    };

    const handleInternetBack = () => {
        setViewState('check_microphone');
    };

    const handleJoinMeeting = () => {
        meetingStore.sessionStore.joinMeeting();
    };

    const handleToggleRecording = () => {
        setIsRecording(!isRecording);
    };

    const handlePlayback = () => {
        setIsPlaying(true);
        setTimeout(() => setIsPlaying(false), 2000);
    };

    return (
        <div className="meeting-root h-screen w-full flex items-center justify-center p-4">
            {viewState === 'appointment_details' && (
                <AppointmentDetailsView
                    meetingDetails={meetingDetails}
                    durationMinutes={durationMinutes}
                    testStatus={testStatus}
                    onStartCheck={handleStartCheck}
                    onRerunCheck={handleRerunCheck}
                    onJoinMeeting={handleJoinMeeting}
                    isJoining={meetingStore.sessionStore.joinState.isLoading}
                />
            )}

            {viewState === 'check_camera' && (
                <CameraCheckView
                    permission={cameraPermission}
                    onGrantPermission={() => setCameraPermission('granted')}
                    onNext={handleCameraNext}
                    onBack={handleCameraBack}
                />
            )}

            {viewState === 'check_microphone' && (
                <MicrophoneCheckView
                    permission={micPermission}
                    onGrantPermission={() => setMicPermission('granted')}
                    isRecording={isRecording}
                    onToggleRecording={handleToggleRecording}
                    isPlaying={isPlaying}
                    onPlayback={handlePlayback}
                    onNext={handleMicNext}
                    onBack={handleMicBack}
                />
            )}

            {viewState === 'check_internet' && (
                <InternetCheckView
                    meetingStore={meetingStore}
                    onComplete={handleInternetComplete}
                    onBack={handleInternetBack}
                />
            )}
        </div>
    );
}
