import React, { useState, useEffect } from 'react';
import { useVideoCallStore } from './context';
import { Button } from '@/ui/components/button/button';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/ui/components/select/select';

export default function Controls() {
  const store = useVideoCallStore();
  const [audioOn, setAudioOn] = useState(store.localAudioOn);
  const [videoOn, setVideoOn] = useState(store.localVideoOn);

  useEffect(() => {
    setAudioOn(store.localAudioOn);
  }, [store.localAudioOn]);
  useEffect(() => {
    setVideoOn(store.localVideoOn);
  }, [store.localVideoOn]);

  async function toggleAudio() {
    try {
      if (!store.stream) return;
      if (store.localAudioOn) {
        await store.stream.stopAudio();
        store.setLocalAudioOn(false);
      } else {
        await store.stream.startAudio();
        store.setLocalAudioOn(true);
      }
    } catch (e) {
      console.warn('toggle audio error', e);
    }
  }

  async function toggleVideo() {
    try {
      if (!store.stream) return;
      if (store.localVideoOn) {
        await store.stream.stopVideo();
        store.setLocalVideoOn(false);
      } else {
        await store.stream.startVideo();
        store.setLocalVideoOn(true);
      }
    } catch (e) {
      console.warn('toggle video error', e);
    }
  }

  async function switchCamera(id?: string) {
    if (!store.stream) return;
    try {
      if (id) await store.stream.switchCamera(id);
      store.setSelectedCameraId(id ?? null);
    } catch (e) { console.warn('switch camera err', e); }
  }

  async function switchMic(id?: string) {
    if (!store.stream) return;
    try {
      if (id) await store.stream.switchMicrophone(id);
      store.setSelectedMicId(id ?? null);
    } catch (e) { console.warn('switch mic err', e); }
  }

  async function switchSpeaker(id?: string) {
    if (!store.stream) return;
    try {
      if (id) await store.stream.switchSpeaker(id);
      store.setSelectedSpeakerId(id ?? null);
    } catch (e) { console.warn('switch speaker err', e); }
  }

  return (
    <div className="flex flex-col md:flex-row items-center gap-4">
      <div className="flex items-center gap-2">
        <Button variant={audioOn ? 'success' : 'outline'} size="sm" onClick={toggleAudio}>{audioOn ? 'Mute' : 'Unmute'}</Button>
        <Button variant={videoOn ? 'success' : 'outline'} size="sm" onClick={toggleVideo}>{videoOn ? 'Stop Video' : 'Start Video'}</Button>
        <Button variant={'destructive'} size="sm" onClick={async () => {
          if (!store.client) return;
          try { await store.client.leave(); } catch (e) {}
          store.reset();
        }}>Leave</Button>
      </div>
      <div className="flex items-center gap-2">
        <Select value={store.selectedCameraId ?? ''} onValueChange={(v) => switchCamera(v === 'default' ? undefined : v ?? undefined)}>
          <SelectTrigger className="border p-1 rounded"><SelectValue placeholder="Camera" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Camera</SelectItem>
            {store.cameras.map((c) => (<SelectItem key={c.deviceId} value={c.deviceId}>{c.label || c.deviceId}</SelectItem>))}
          </SelectContent>
        </Select>
        <Select value={store.selectedMicId ?? ''} onValueChange={(v) => switchMic(v === 'default' ? undefined : v ?? undefined)}>
          <SelectTrigger className="border p-1 rounded"><SelectValue placeholder="Microphone" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Microphone</SelectItem>
            {store.microphones.map((c) => (<SelectItem key={c.deviceId} value={c.deviceId}>{c.label || c.deviceId}</SelectItem>))}
          </SelectContent>
        </Select>
        <Select value={store.selectedSpeakerId ?? ''} onValueChange={(v) => switchSpeaker(v === 'default' ? undefined : v ?? undefined)}>
          <SelectTrigger className="border p-1 rounded"><SelectValue placeholder="Speaker" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Speaker</SelectItem>
            {store.speakers.map((c) => (<SelectItem key={c.deviceId} value={c.deviceId}>{c.label || c.deviceId}</SelectItem>))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
