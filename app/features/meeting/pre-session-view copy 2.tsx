import { useState } from "react";
import { useMeetingStore } from "./context";
import { formatDate, formatTime } from "../../core/utils/date-fmt";
import { Mic, Camera, Settings, Calendar } from "lucide-react";
import { Avatar } from "../../ui/components/avatar/avatar";
import { Button } from "../../ui/components/button/button";
import { BrandLogo } from "../shared/components/branding/brand-logo";
import { PreJoinChecks } from "./pre-join-checks";

export function PreSessionView() {
    const { meetingDetails, sessionStore } = useMeetingStore();
    const [isSetupMode, setIsSetupMode] = useState(false);

    // Assuming meetingDetails is available as per requirements
    const { doctorInfo, patientInfo, startsAt } = meetingDetails;

    const handleJoinMeeting = () => {
        sessionStore.joinMeeting();
    };

    if (isSetupMode) {
        return (
            <PreJoinChecks
                onComplete={() => setIsSetupMode(false)}
                onSkip={() => setIsSetupMode(false)}
            />
        );
    }

    return (
        <div className="min-h-screen w-full bg-white flex flex-col">
            {/* App Bar */}
            <header className="h-16 border-b border-neutral-100 flex items-center px-4 lg:px-8 bg-white shrink-0">
                <BrandLogo showImage={true} hideText={false} />
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-4 lg:p-8 overflow-y-auto">
                <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-start lg:items-center">

                    {/* Left Column: Camera Preview */}
                    <div className="w-full aspect-video bg-black rounded-2xl relative overflow-hidden shadow-2xl flex items-center justify-center order-1">
                        {/* Placeholder for actual camera feed */}
                        <div className="absolute inset-0 bg-neutral-900" />

                        {/* Overlay Icons */}
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">
                            <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
                                <Mic className="w-5 h-5" />
                            </div>
                            <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
                                <Camera className="w-5 h-5" />
                            </div>
                            <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
                                <Settings className="w-5 h-5" />
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Appointment Details Panel */}
                    <div className="w-full max-w-md mx-auto lg:mx-0 order-2">
                        <div className="bg-white rounded-xl shadow-lg border border-neutral-100 overflow-hidden">
                            <div className="p-5 space-y-4">

                                {/* Joining As (Patient) */}
                                <div className="flex items-center gap-3">
                                    <Avatar
                                        id={patientInfo.patientId}
                                        name={patientInfo.name}
                                        imageUrl={patientInfo.profilePictureUrl}
                                        sizeClass="w-10 h-10"
                                        textSizeClass="text-base"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-0.5">Joining As</p>
                                        <p className="font-bold text-neutral-900 truncate">{patientInfo.name}</p>
                                        <div className="text-xs text-neutral-500 truncate">
                                            {patientInfo.email || patientInfo.phone}
                                        </div>
                                    </div>
                                </div>

                                <div className="h-px bg-neutral-100 w-full" />

                                {/* Joining With (Doctor) */}
                                <div className="flex items-center gap-3">
                                    <Avatar
                                        id={doctorInfo.doctorId}
                                        name={doctorInfo.firstName + (doctorInfo.lastName ? ` ${doctorInfo.lastName}` : '')}
                                        imageUrl={doctorInfo.profilePictureUrl}
                                        sizeClass="w-10 h-10"
                                        textSizeClass="text-base"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-0.5">Joining With</p>
                                        <p className="font-bold text-neutral-900 truncate">Dr. {doctorInfo.firstName} {doctorInfo.lastName}</p>
                                        <div className="text-xs text-neutral-500 truncate">
                                            {doctorInfo.email || doctorInfo.phone}
                                        </div>
                                    </div>
                                </div>

                                <div className="h-px bg-neutral-100 w-full" />

                                {/* Appointment Time */}
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700 shrink-0">
                                        <Calendar className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-0.5">Time</p>
                                        <div className="flex items-baseline gap-2">
                                            <p className="font-bold text-neutral-900">
                                                {formatDate(startsAt)}
                                            </p>
                                            <span className="text-neutral-300">•</span>
                                            <p className="text-sm text-neutral-600 font-medium">
                                                {formatTime(startsAt)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions Footer */}
                            <div className="p-4 bg-neutral-50 border-t border-neutral-100 flex flex-col gap-2">
                                <Button
                                    className="w-full h-10 text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200"
                                    onClick={handleJoinMeeting}
                                    loading={sessionStore.joinState.isLoading}
                                >
                                    Join Meeting
                                </Button>
                                <Button
                                    variant="ghost"
                                    className="w-full h-10 text-sm text-indigo-600 bg-white hover:bg-indigo-50 border border-transparent hover:border-indigo-100"
                                    onClick={() => setIsSetupMode(true)}
                                >
                                    Setup Device
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
