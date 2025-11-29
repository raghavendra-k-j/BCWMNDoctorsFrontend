import { useEffect, useState } from "react";
import { useMeetingStore } from "../context";
import { PanelCloseButton, PanelContainer, PanelContent, PanelHeader, PanelTitle } from "./panel-container";
import { MeetingRadioGroup, MeetingRadioGroupItem } from "./meeting-radio-group";
import { MeetingLabel } from "./meeting-label";
import type { MeetingMediaDeviceInfo } from "../client/meeting-client";
import { cn } from "@/ui/utils/cn";

export function SettingsPanel() {
    const store = useMeetingStore();
    const [microphones, setMicrophones] = useState<MeetingMediaDeviceInfo[]>([]);
    const [cameras, setCameras] = useState<MeetingMediaDeviceInfo[]>([]);
    const [speakers, setSpeakers] = useState<MeetingMediaDeviceInfo[]>([]);

    const [selectedMic, setSelectedMic] = useState<string>("");
    const [selectedCamera, setSelectedCamera] = useState<string>("");
    const [selectedSpeaker, setSelectedSpeaker] = useState<string>("");

    useEffect(() => {
        const loadDevices = async () => {
            try {
                const mics = await store.meetingClient.getMicrophones();
                const cams = await store.meetingClient.getCameras();
                const spks = await store.meetingClient.getSpeakers();

                setMicrophones(mics);
                setCameras(cams);
                setSpeakers(spks);

                if (mics.length > 0) setSelectedMic(mics[0].deviceId);
                if (cams.length > 0) setSelectedCamera(cams[0].deviceId);
                if (spks.length > 0) setSelectedSpeaker(spks[0].deviceId);
            } catch (error) {
                console.error("Failed to load devices", error);
            }
        };

        loadDevices();
    }, [store.meetingClient]);

    const handleMicChange = (value: string) => {
        setSelectedMic(value);
        store.meetingClient.selectMicrophone(value);
    };

    const handleCameraChange = (value: string) => {
        setSelectedCamera(value);
        store.meetingClient.selectCamera(value);
    };

    const handleSpeakerChange = (value: string) => {
        setSelectedSpeaker(value);
        store.meetingClient.selectSpeaker(value);
    };

    return (
        <PanelContainer>
            <PanelHeader>
                <PanelTitle>Settings</PanelTitle>
                <PanelCloseButton onClick={() => store.toggleSettings()} />
            </PanelHeader>
            <PanelContent className="space-y-6 p-4">

                {/* Microphone Section */}
                <div className="space-y-2">
                    <MeetingLabel className="text-xs font-bold text-white/50 uppercase tracking-wider px-1">Microphone</MeetingLabel>
                    <div className="bg-white/5 rounded-xl p-1.5 border border-white/10">
                        <MeetingRadioGroup value={selectedMic} onValueChange={handleMicChange} className="gap-1">
                            {microphones.map((mic) => {
                                const isSelected = selectedMic === mic.deviceId;
                                return (
                                    <div
                                        key={mic.deviceId}
                                        className={cn(
                                            "flex items-center space-x-3 px-3 py-2 rounded-lg transition-all cursor-pointer",
                                            isSelected ? "bg-white/10 shadow-sm" : "hover:bg-white/5 text-white/70 hover:text-white"
                                        )}
                                        onClick={() => handleMicChange(mic.deviceId)}
                                    >
                                        <MeetingRadioGroupItem value={mic.deviceId} id={`mic-${mic.deviceId}`} />
                                        <MeetingLabel htmlFor={`mic-${mic.deviceId}`} className={cn("font-medium cursor-pointer flex-1 text-sm", isSelected ? "text-white" : "text-inherit")}>
                                            {mic.label || `Microphone ${mic.deviceId}`}
                                        </MeetingLabel>
                                    </div>
                                );
                            })}
                            {microphones.length === 0 && <div className="text-sm text-white/50 italic px-3 py-2">No microphones found</div>}
                        </MeetingRadioGroup>
                    </div>
                </div>

                {/* Camera Section */}
                <div className="space-y-2">
                    <MeetingLabel className="text-xs font-bold text-white/50 uppercase tracking-wider px-1">Camera</MeetingLabel>
                    <div className="bg-white/5 rounded-xl p-1.5 border border-white/10">
                        <MeetingRadioGroup value={selectedCamera} onValueChange={handleCameraChange} className="gap-1">
                            {cameras.map((cam) => {
                                const isSelected = selectedCamera === cam.deviceId;
                                return (
                                    <div
                                        key={cam.deviceId}
                                        className={cn(
                                            "flex items-center space-x-3 px-3 py-2 rounded-lg transition-all cursor-pointer",
                                            isSelected ? "bg-white/10 shadow-sm" : "hover:bg-white/5 text-white/70 hover:text-white"
                                        )}
                                        onClick={() => handleCameraChange(cam.deviceId)}
                                    >
                                        <MeetingRadioGroupItem value={cam.deviceId} id={`cam-${cam.deviceId}`} />
                                        <MeetingLabel htmlFor={`cam-${cam.deviceId}`} className={cn("font-medium cursor-pointer flex-1 text-sm", isSelected ? "text-white" : "text-inherit")}>
                                            {cam.label || `Camera ${cam.deviceId}`}
                                        </MeetingLabel>
                                    </div>
                                );
                            })}
                            {cameras.length === 0 && <div className="text-sm text-white/50 italic px-3 py-2">No cameras found</div>}
                        </MeetingRadioGroup>
                    </div>
                </div>

                {/* Speaker Section */}
                <div className="space-y-2">
                    <MeetingLabel className="text-xs font-bold text-white/50 uppercase tracking-wider px-1">Speaker</MeetingLabel>
                    <div className="bg-white/5 rounded-xl p-1.5 border border-white/10">
                        <MeetingRadioGroup value={selectedSpeaker} onValueChange={handleSpeakerChange} className="gap-1">
                            {speakers.map((spk) => {
                                const isSelected = selectedSpeaker === spk.deviceId;
                                return (
                                    <div
                                        key={spk.deviceId}
                                        className={cn(
                                            "flex items-center space-x-3 px-3 py-2 rounded-lg transition-all cursor-pointer",
                                            isSelected ? "bg-white/10 shadow-sm" : "hover:bg-white/5 text-white/70 hover:text-white"
                                        )}
                                        onClick={() => handleSpeakerChange(spk.deviceId)}
                                    >
                                        <MeetingRadioGroupItem value={spk.deviceId} id={`spk-${spk.deviceId}`} />
                                        <MeetingLabel htmlFor={`spk-${spk.deviceId}`} className={cn("font-medium cursor-pointer flex-1 text-sm", isSelected ? "text-white" : "text-inherit")}>
                                            {spk.label || `Speaker ${spk.deviceId}`}
                                        </MeetingLabel>
                                    </div>
                                );
                            })}
                            {speakers.length === 0 && <div className="text-sm text-white/50 italic px-3 py-2">No speakers found</div>}
                        </MeetingRadioGroup>
                    </div>
                </div>

            </PanelContent>
        </PanelContainer>
    );
}
