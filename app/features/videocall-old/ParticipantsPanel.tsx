import React from 'react';
import { useVideoCallStore } from './context';

export default function ParticipantsPanel() {
  const store = useVideoCallStore();
  return (
    <div className="p-2 border rounded bg-white">
      <h4 className="font-semibold mb-2">Participants ({store.participants.length + (store.joined ? 1 : 0)})</h4>
      <ul className="text-sm space-y-1">
        {/* Local user */}
        {store.joined && (
          <li key="self" className="flex justify-between items-center">
            <div className="font-medium">You</div>
            <div className="text-xs text-gray-500">{store.localAudioOn ? 'Mic on' : 'Mic off'}</div>
          </li>
        )}
        {store.participants.map((p) => (
          <li key={p.userId} className="flex justify-between items-center">
            <div>{p.displayName ?? p.userId}</div>
            <div className="text-xs text-gray-500">{p.bAudioOn ? 'Mic on' : 'Mic off'}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
