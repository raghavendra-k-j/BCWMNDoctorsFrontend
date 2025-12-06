import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/ui/components/select/select";
import { cn } from "@/ui/utils/cn";
import { Camera, Mic, Volume2, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingButton } from "../components/button";
import type { MediaDeviceInfo } from "../core/modals";
import { getLocalPreviewManager } from "../core/local-preview-manager";
import { useMeetingZone } from "../zone-store";
import { usePreCallStore } from "./store";

export function DeviceSettings({ className }: { className?: string }) {
    const preCallStore = usePreCallStore();
    const meetingZone = useMeetingZone();
    const previewManager = getLocalPreviewManager();
    const { t } = preCallStore;

    const handleCameraChange = async (deviceId: string) => {
        meetingZone.setSelectedCamera(deviceId);
        // If preview is active, switch the camera
        if (previewManager.isVideoPreviewActive) {
            await previewManager.switchCamera(deviceId);
        }
    };

    const handleMicrophoneChange = async (deviceId: string) => {
        meetingZone.setSelectedMicrophone(deviceId);
        // If audio preview is active, switch the microphone
        if (previewManager.isAudioPreviewActive) {
            await previewManager.switchMicrophone(deviceId);
        }
    };

    const handleSpeakerChange = (deviceId: string) => {
        meetingZone.setSelectedSpeaker(deviceId);
    };

    return (
        <div className={cn(
            "bg-surface border border-default rounded-2xl overflow-hidden",
            className
        )}>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-default">
                <h3 className="text-base font-bold text-default">
                    {t("pre_call_settings_title")}
                </h3>
                <button
                    onClick={() => preCallStore.toggleSettings()}
                    className="p-1.5 rounded-full hover:bg-neutral-100 transition-colors cursor-pointer"
                    aria-label="Close settings"
                >
                    <X className="size-4 text-secondary" />
                </button>
            </div>

            {/* Settings Content */}
            <div className="p-5 space-y-5">
                {/* Camera */}
                <Observer>
                    {() => (
                        <DeviceSelect
                            icon={<Camera className="size-4 text-secondary" />}
                            label={t("settings_camera_title")}
                            devices={meetingZone.cameras}
                            selectedDeviceId={meetingZone._selectedCameraId}
                            onSelect={handleCameraChange}
                            emptyMessage={t("settings_camera_empty")}
                        />
                    )}
                </Observer>

                {/* Microphone */}
                <Observer>
                    {() => (
                        <DeviceSelect
                            icon={<Mic className="size-4 text-secondary" />}
                            label={t("settings_microphone_title")}
                            devices={meetingZone.microphones}
                            selectedDeviceId={meetingZone._selectedMicrophoneId}
                            onSelect={handleMicrophoneChange}
                            emptyMessage={t("settings_microphone_empty")}
                        />
                    )}
                </Observer>

                {/* Speaker */}
                <Observer>
                    {() => (
                        <DeviceSelect
                            icon={<Volume2 className="size-4 text-secondary" />}
                            label={t("settings_speaker_title")}
                            devices={meetingZone.speakers}
                            selectedDeviceId={meetingZone._selectedSpeakerId}
                            onSelect={handleSpeakerChange}
                            emptyMessage={t("settings_speaker_empty")}
                            trailing={
                                <MeetingButton
                                    size="sm"
                                    variant="outline"
                                    onClick={() => meetingZone.testSpeaker()}
                                    className="shrink-0"
                                >
                                    <Volume2 className="size-4" />
                                    {t("test_speaker_btn")}
                                </MeetingButton>
                            }
                        />
                    )}
                </Observer>
            </div>
        </div>
    );
}

function DeviceSelect({
    icon,
    label,
    devices,
    selectedDeviceId,
    onSelect,
    emptyMessage,
    trailing
}: {
    icon: React.ReactNode;
    label: string;
    devices: MediaDeviceInfo[];
    selectedDeviceId: string | null;
    onSelect: (deviceId: string) => void;
    emptyMessage: string;
    trailing?: React.ReactNode;
}) {
    const hasDevices = devices.length > 0;

    return (
        <div className="space-y-2">
            {/* Label Row */}
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    {icon}
                    <span className="text-sm font-semibold text-default">
                        {label}
                    </span>
                </div>
                {trailing}
            </div>

            {/* Select */}
            {hasDevices ? (
                <Select
                    value={selectedDeviceId ?? undefined}
                    onValueChange={onSelect}
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder={label} />
                    </SelectTrigger>
                    <SelectContent>
                        {devices.map((device) => (
                            <SelectItem key={device.deviceId} value={device.deviceId}>
                                {device.label || `Device (${device.deviceId.slice(0, 8)}...)`}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ) : (
                <div className="px-3 py-2 text-sm text-tertiary bg-neutral-50 rounded-lg border border-default">
                    {emptyMessage}
                </div>
            )}
        </div>
    );
}
