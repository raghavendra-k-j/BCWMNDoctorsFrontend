import React from 'react';
import VideoTile from './VideoTile';
import type { Participant } from './store';

type Props = {
  stream: any | null;
  participants: Participant[];
  selfUserId?: string | null;
};

export default function VideoGrid({ stream, participants, selfUserId }: Props) {
  return (
    <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 overflow-auto max-h-[60vh]">
      {/* Self view (if we have a stream and self user) */}
      {stream && selfUserId && (
        <VideoTile key={selfUserId} userId={selfUserId} displayName={'You'} stream={stream} />
      )}

      {participants.map((p) => (
        <VideoTile key={p.userId} userId={p.userId} displayName={p.displayName} stream={stream} />
      ))}
    </div>
  );
}
