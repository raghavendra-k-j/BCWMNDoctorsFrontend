import { useEffect, useState } from "react";
import { useMeetingStore } from "../context";
import { PanelCloseButton, PanelContainer, PanelContent, PanelHeader, PanelTitle } from "./panel-container";
import { MeetingRadioGroup, MeetingRadioGroupItem } from "./meeting-radio-group";
import { MeetingLabel } from "./meeting-label";
import type { MeetingMediaDeviceInfo } from "../client/meeting-client";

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
            <PanelContent className="space-y-8 p-6">

                {/* Microphone Section */}
                <div className="space-y-4">
                    <MeetingLabel className="text-sm font-semibold text-white/70 uppercase tracking-wider">Microphone</MeetingLabel>
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <MeetingRadioGroup value={selectedMic} onValueChange={handleMicChange} className="gap-3">
                            {microphones.map((mic) => (
                                <div key={mic.deviceId} className="flex items-center space-x-3 p-2 rounded-md hover:bg-white/5 transition-colors cursor-pointer" onClick={() => handleMicChange(mic.deviceId)}>
                                    <MeetingRadioGroupItem value={mic.deviceId} id={`mic-${mic.deviceId}`} />
                                    <MeetingLabel htmlFor={`mic-${mic.deviceId}`} className="font-normal cursor-pointer flex-1">
                                        {mic.label || `Microphone ${mic.deviceId}`}
                                    </MeetingLabel>
                                </div>
                            ))}
                            {microphones.length === 0 && <div className="text-sm text-white/50 italic px-2">No microphones found</div>}
                        </MeetingRadioGroup>
                    </div>
                </div>

                {/* Camera Section */}
                <div className="space-y-4">
                    <MeetingLabel className="text-sm font-semibold text-white/70 uppercase tracking-wider">Camera</MeetingLabel>
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <MeetingRadioGroup value={selectedCamera} onValueChange={handleCameraChange} className="gap-3">
                            {cameras.map((cam) => (
                                <div key={cam.deviceId} className="flex items-center space-x-3 p-2 rounded-md hover:bg-white/5 transition-colors cursor-pointer" onClick={() => handleCameraChange(cam.deviceId)}>
                                    <MeetingRadioGroupItem value={cam.deviceId} id={`cam-${cam.deviceId}`} />
                                    <MeetingLabel htmlFor={`cam-${cam.deviceId}`} className="font-normal cursor-pointer flex-1">
                                        {cam.label || `Camera ${cam.deviceId}`}
                                    </MeetingLabel>
                                </div>
                            ))}
                            {cameras.length === 0 && <div className="text-sm text-white/50 italic px-2">No cameras found</div>}
                        </MeetingRadioGroup>
                    </div>
                </div>

                {/* Speaker Section */}
                <div className="space-y-4">
                    <MeetingLabel className="text-sm font-semibold text-white/70 uppercase tracking-wider">Speaker</MeetingLabel>
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <MeetingRadioGroup value={selectedSpeaker} onValueChange={handleSpeakerChange} className="gap-3">
                            {speakers.map((spk) => (
                                <div key={spk.deviceId} className="flex items-center space-x-3 p-2 rounded-md hover:bg-white/5 transition-colors cursor-pointer" onClick={() => handleSpeakerChange(spk.deviceId)}>
                                    <MeetingRadioGroupItem value={spk.deviceId} id={`spk-${spk.deviceId}`} />
                                    <MeetingLabel htmlFor={`spk-${spk.deviceId}`} className="font-normal cursor-pointer flex-1">
                                        {spk.label || `Speaker ${spk.deviceId}`}
                                    </MeetingLabel>
                                </div>
                            ))}
                            {speakers.length === 0 && <div className="text-sm text-white/50 italic px-2">No speakers found</div>}
                        </MeetingRadioGroup>
                    </div>
                </div>

            </PanelContent>
        </PanelContainer>
    );
}
