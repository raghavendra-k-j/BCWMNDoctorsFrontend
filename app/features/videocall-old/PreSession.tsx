import React, { useEffect, useRef, useState } from 'react';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/ui/components/select/select';
import { Button } from '@/ui/components/button/button';
import { useVideoCallStore } from './context';

type Props = {
  onPreviewReady?: (stream?: MediaStream) => void;
};

export default function PreSession(props: Props) {
  const store = useVideoCallStore();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [selectedMic, setSelectedMic] = useState<string | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);

  useEffect(() => {
    // sync with store initial value if available
    if (store.selectedCameraId) setSelectedCamera(store.selectedCameraId);
    if (store.selectedMicId) setSelectedMic(store.selectedMicId);
    async function loadDevices() {
      try {
        if (!navigator?.mediaDevices?.enumerateDevices) {
          setDevices([]);
          return;
        }
        const list = await navigator.mediaDevices.enumerateDevices();
        const cams = list.filter((d) => d.kind === 'videoinput');
        const mics = list.filter((d) => d.kind === 'audioinput');
        const speakers = list.filter((d) => d.kind === 'audiooutput');
        setDevices(list.filter((d) => d.kind === 'videoinput' || d.kind === 'audioinput' || d.kind === 'audiooutput'));
        store.setDevices({ cameras: cams, microphones: mics, speakers });
        // if we have stored values, set them
        if (cams.length && !store.selectedCameraId) store.setSelectedCameraId(cams[0].deviceId);
        if (mics.length && !store.selectedMicId) store.setSelectedMicId(mics[0].deviceId);
      } catch (e) {
        console.warn('Failed to enumerate devices', e);
      }
    }
    loadDevices();
  }, []);

  async function startNativePreview() {
    try {
      const constraints: MediaStreamConstraints = {
        audio: selectedMic ? { deviceId: { exact: selectedMic } } : true,
        video: selectedCamera ? { deviceId: { exact: selectedCamera } } : true,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play();
      }
      setIsPreviewing(true);
      store.setSelectedCameraId(selectedCamera ?? null);
      store.setSelectedMicId(selectedMic ?? null);
      props.onPreviewReady?.(stream);
    } catch (err) {
      console.error('Permission rejected or device in use', err);
      alert('Camera or microphone permission is required to continue.');
    }
  }

  function stopNativePreview() {
    if (!videoRef.current) return;
    const mediaStream = videoRef.current.srcObject as MediaStream | null;
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
    }
    videoRef.current.srcObject = null;
    setIsPreviewing(false);
    props.onPreviewReady?.();
  }

  return (
    <div className="p-4 bg-white rounded shadow-sm">
      <h3 className="text-lg font-semibold mb-2">Pre-Session: Camera & Microphone Permissions</h3>
      <div className="grid gap-2 mb-2">
        <label className="text-sm">Camera</label>
        <Select value={selectedCamera === 'default' ? 'default' : (selectedCamera ?? '')} onValueChange={(val) => {
          setSelectedCamera(val === 'default' ? 'default' : (val || null));
          store.setSelectedCameraId(val === 'default' ? null : (val || null));
        }}>
          <SelectTrigger className="border px-2 py-1 rounded w-full">
            <SelectValue placeholder="Default camera" />
          </SelectTrigger>
          <SelectContent>
              <SelectItem value="default">Default camera</SelectItem>
            {devices.filter((d) => d.kind === 'videoinput').map((d) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>{d.label || d.deviceId}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <label className="text-sm">Microphone</label>
        <Select value={selectedMic === 'default' ? 'default' : (selectedMic ?? '')} onValueChange={(val) => {
          setSelectedMic(val === 'default' ? 'default' : (val || null));
          store.setSelectedMicId(val === 'default' ? null : (val || null));
        }}>
          <SelectTrigger className="border px-2 py-1 rounded w-full">
            <SelectValue placeholder="Default microphone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Default microphone</SelectItem>
            {devices.filter((d) => d.kind === 'audioinput').map((d) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>{d.label || d.deviceId}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 items-center mb-3">
        <Button variant="default" size="default" onClick={() => startNativePreview()}>
          Request Permission & Preview
        </Button>
        {isPreviewing && (
          <Button variant="outline" size="sm" onClick={() => stopNativePreview()}>Stop Preview</Button>
        )}
      </div>

      <div>
        <video ref={videoRef} className="w-full bg-black" playsInline />
      </div>
    </div>
  );
}
