import { formatDate } from "@/core/utils/date-fmt";
import { formatFullName, formatMiddleDotSeparated } from "@/core/utils/name";
import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import type { MeetingDoctorInfo, MeetingPatientInfo } from "@/domain/appt/models/meeting-details";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Calendar, Camera, Mic, Settings } from "lucide-react";
import { BrandLogo } from "../shared/components/branding/brand-logo";
import { MeetingButton } from "./components/button";
import { MeetingControl } from "./components/meeting-control";
import { useMeetingStore } from "./context";

export function PreSessionView() {
    return (
        <div className="bg-surface flex-1 h-full flex flex-col">
            <AppBar />
            <main className="container flex flex-col lg:flex-row flex-1 h-full overflow-y-auto items-center justify-start lg:justify-center p-4 sm:p-6 lg:p-8 gap-6 lg:gap-8 xl:gap-12">
                <CameraPreviewView className="w-full lg:flex-1 max-w-3xl" />
                <AppointmentDetailsView className="w-full lg:flex-1 max-w-md" />
            </main>
        </div>
    );
}

function AppBar() {
    return (
        <header className="bg-surface border-b border-default flex items-center px-4 sm:px-6 py-2 h-14 shrink-0">
            <BrandLogo
                imageClassName="h-8 sm:h-10"
                showImage={true}
                hideText={true}
            />
        </header>
    );
}

function CameraPreviewView({ className }: { className?: string }) {
    return (
        <div className={cn(
            "aspect-video bg-zinc-900 rounded-xl sm:rounded-2xl relative overflow-hidden shadow-lg lg:shadow-2xl flex items-center justify-center",
            className
        )}>
            {/* Placeholder for actual camera feed */}
            <div className="absolute inset-0 bg-zinc-900" />

            {/* Bottom Control Icons */}
            <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex flex-row gap-3 sm:gap-4">
                <MeetingControl icon={Mic} label="Mic" />
                <MeetingControl icon={Camera} label="Camera" />
                <MeetingControl icon={Settings} label="Settings" />
            </div>
        </div>
    );
}

interface PersonInfoProps {
    label: string;
    id: string;
    name: string;
    subtext: string;
    imageUrl?: string | null;
}

function PersonInfo({ label, id, name, subtext, imageUrl }: PersonInfoProps) {
    return (
        <div className="flex items-center gap-3 px-6 py-3">
            <Avatar
                id={id}
                name={name}
                imageUrl={serverFileUrlSafe(imageUrl)}
                sizeClass="size-16"
                textSizeClass="text-sm sm:text-base"
                className="rounded-2xl"
            />
            <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
                    {label}
                </p>
                <p className="font-semibold text-default truncate">
                    {name}
                </p>
                <p className="text-sm text-secondary truncate">
                    {subtext}
                </p>
            </div>
        </div>
    );
}

function AppointmentDetailsView({ className }: { className?: string }) {
    const store = useMeetingStore();
    const meetingDetails = store.meetingDetails;
    const { patientInfo, doctorInfo, startsAt } = meetingDetails;
    const isParticipant = store.isCurrentUserParticipant;
    const joiningAs = isParticipant ? patientInfo : doctorInfo;
    const joiningWith = isParticipant ? doctorInfo : patientInfo;

    const getPersonDisplayInfo = (
        person: MeetingDoctorInfo | MeetingPatientInfo,
        isDoctor: boolean
    ) => {
        if (isDoctor) {
            const doctor = person as MeetingDoctorInfo;
            return {
                name: formatFullName(doctor.firstName, doctor.lastName),
                subtext: formatMiddleDotSeparated(
                    doctor.email,
                    formatPhoneSafe(doctor.phone)
                ),
                imageUrl: doctor.profilePictureUrl,
                id: doctor.doctorId,
            };
        } else {
            const patient = person as MeetingPatientInfo;
            return {
                name: patient.name,
                subtext: formatMiddleDotSeparated(
                    patient.email,
                    formatPhoneSafe(patient.phone)
                ),
                imageUrl: patient.profilePictureUrl,
                id: patient.patientId,
            };
        }
    };

    const joiningAsInfo = getPersonDisplayInfo(joiningAs, !isParticipant);
    const joiningWithInfo = getPersonDisplayInfo(joiningWith, isParticipant);

    return (
        <div className={cn("flex justify-center lg:justify-start", className)}>
            <div className="w-full bg-surface rounded-xl shadow-lg border border-default overflow-hidden divide-y divide-default">
                {/* Joining As */}
                <PersonInfo label="Joining As" {...joiningAsInfo} />

                {/* Joining With */}
                <PersonInfo label="Joining With" {...joiningWithInfo} />

                {/* Appointment DateTime */}
                <div className="flex items-center gap-3 px-6 py-3">
                    <div className="size-16 rounded-2xl bg-yellow-100 flex items-center justify-center text-yellow-700 shrink-0">
                        <Calendar className="size-10" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-secondary uppercase tracking-wider mb-0.5">
                            Appointment Date
                        </p>
                        <p className="font-semibold text-default text-sm sm:text-base">
                            {formatDate(startsAt)}
                        </p>
                    </div>
                </div>


                <div className="flex flex-col px-6 py-4 gap-2">
                    <MeetingButton size={"lg"}>Join Meeting</MeetingButton>
                    <MeetingButton size={"lg"} variant={"ghost"}>Cancel</MeetingButton>
                </div>
            </div>
        </div>
    );
}