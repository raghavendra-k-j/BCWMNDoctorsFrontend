import React, { useEffect, useRef, useState } from 'react';
import { useVideoCallStore } from './context';
import { Button } from '@/ui/components/button/button';
import { Input } from '@/ui/components/input/input';
import VideoGrid from './VideoGrid';
import Controls from './Controls';
import ParticipantsPanel from './ParticipantsPanel';
import { AdminScrollableContainer, AdminFixedContainer } from '../shared/components/admin-containers/admin-scrollable-container';

type Props = {
  clientRef: React.MutableRefObject<any> | null;
};

export default function Session({ clientRef }: Props) {
  const store = useVideoCallStore();
  const [topic, setTopic] = useState('demo-topic');
  const [token, setToken] = useState('');
  const [userName, setUserName] = useState('Guest');
  const [sessionPassword, setSessionPassword] = useState('');
  const [connected, setConnected] = useState(false);
  const streamRef = useRef<any>(null);

  useEffect(() => {
    if (clientRef?.current) store.setClient(clientRef.current);
    return () => {
      (async () => {
        if (!clientRef?.current) return;
        try {
          if (store.joined) await clientRef.current.leave();
          if (clientRef.current.destroy) clientRef.current.destroy();
          const _ls = (clientRef.current as any)._vc_local_listeners;
          if (_ls) {
            try {
              clientRef.current.off('user-added', _ls.onUserAdded);
              clientRef.current.off('user-removed', _ls.onUserRemoved);
              clientRef.current.off('peer-video-state-change', _ls.onPeerVideoStateChange);
              clientRef.current.off('user-updated', _ls.onUserUpdated);
            } catch (e) {}
          }
        } catch (e) {
          // ignore
        }
      })();
    };
  }, [clientRef]);

  async function joinSession() {
    if (!clientRef?.current) {
      alert('Zoom SDK client not loaded yet');
      return;
    }
    try {
      await clientRef.current.init('en-US', 'Global', { patchJsMedia: true });
      await clientRef.current.join(topic, token, userName, sessionPassword);
      const stream = clientRef.current.getMediaStream();
      streamRef.current = stream;
      store.setStream(stream);

      // try start audio/video where possible
      try { await stream.startAudio(); store.setLocalAudioOn(true); } catch (e) {}
      try { await stream.startVideo(); store.setLocalVideoOn(true); } catch (e) {}

      const currentUser = clientRef.current.getCurrentUserInfo();
      const users = clientRef.current.getAllUser() || [];
      const remoteUsers = users
        .filter((u: any) => u.userId !== currentUser.userId)
        .map((u: any) => ({ userId: u.userId, displayName: u.userName, bVideoOn: u.bVideoOn, bAudioOn: u.bAudioOn }));
      store.addParticipants(remoteUsers);
      store.setJoined(true);

      // event handlers
      const onUserAdded = (payload: any) => {
        const arr = payload.map((p: any) => ({ userId: p.userId, displayName: p.userName, bVideoOn: p.bVideoOn, bAudioOn: p.bAudioOn }));
        store.addParticipants(arr);
      };
      const onUserRemoved = (payload: any) => {
        const ids = payload.map((p: any) => p.userId);
        store.removeParticipantsByIds(ids);
      };
      const onPeerVideoStateChange = (payload: any) => {
        payload.forEach((p: any) => {
          if (p.action === 'Start') {
            store.updateParticipant(p.userId, { bVideoOn: true });
          } else if (p.action === 'Stop') {
            store.updateParticipant(p.userId, { bVideoOn: false });
          }
        });
      };
      const onUserUpdated = (payload: any) => {
        payload.forEach((u: any) => {
          store.updateParticipant(u.userId, { bAudioOn: u.bAudioOn, bVideoOn: u.bVideoOn, displayName: u.userName });
        });
      };

      clientRef.current.on('user-added', onUserAdded);
      clientRef.current.on('user-removed', onUserRemoved);
      clientRef.current.on('peer-video-state-change', onPeerVideoStateChange);
      clientRef.current.on('user-updated', onUserUpdated);

      // stash listeners for cleanup
      (clientRef.current as any)._vc_local_listeners = { onUserAdded, onUserRemoved, onPeerVideoStateChange, onUserUpdated };
      setConnected(true);
    } catch (err) {
      console.error('join failed', err);
      alert('Failed to join session: ' + (err as Error).message);
    }
  }

  async function leaveSession() {
    if (!clientRef?.current) return;
    try {
      await clientRef.current.leave();
      setConnected(false);
      // detach all videos
      try {
        const all = clientRef.current.getAllUser() || [];
        all.forEach((u: any) => { try { streamRef.current?.detachVideo(u.userId); } catch (e) {} });
      } catch (e) {}
      // remove listeners
      const _ls = (clientRef.current as any)._vc_local_listeners;
      if (_ls) {
        try {
          clientRef.current.off('user-added', _ls.onUserAdded);
          clientRef.current.off('user-removed', _ls.onUserRemoved);
          clientRef.current.off('peer-video-state-change', _ls.onPeerVideoStateChange);
          clientRef.current.off('user-updated', _ls.onUserUpdated);
        } catch (e) {}
        delete (clientRef.current as any)._vc_local_listeners;
      }
      store.reset();
    } catch (e) {
      console.warn('leave failed', e);
    }
  }

  return (
    <div className="p-4 bg-white rounded shadow-sm mt-4">
      <h3 className="text-lg font-semibold mb-2">Join Session</h3>
      <div className="grid gap-2 mb-3">
        <Input className="border p-1 rounded" placeholder="Topic" value={topic} onChange={(e)=>setTopic(e.target.value)} />
        <Input className="border p-1 rounded" placeholder="Video SDK JWT (paste here)" value={token} onChange={(e)=>setToken(e.target.value)} />
        <Input className="border p-1 rounded" placeholder="Display name" value={userName} onChange={(e)=>setUserName(e.target.value)} />
        <Input className="border p-1 rounded" placeholder="Session passcode (optional)" value={sessionPassword} onChange={(e)=>setSessionPassword(e.target.value)} />
      </div>
      <div className="flex gap-2">
        {!connected ? (
          <Button variant="default" size="default" onClick={() => joinSession()}>Join</Button>
        ) : (
          <Button variant="destructive" size="default" onClick={() => leaveSession()}>Leave</Button>
        )}
      </div>

      <div className="mt-4 grid gap-2">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <AdminScrollableContainer>
              <VideoGrid stream={store.stream} participants={store.participants} selfUserId={store.client?.getCurrentUserInfo()?.userId ?? null} />
              <div className="mt-3"><Controls /></div>
            </AdminScrollableContainer>
          </div>
          <div style={{ width: 260 }}>
            <AdminFixedContainer>
              <ParticipantsPanel />
            </AdminFixedContainer>
          </div>
        </div>
      </div>
        </div>
      );
    }
