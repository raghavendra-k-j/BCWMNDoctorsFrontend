import React from 'react';
import VideoTile from './VideoTile';
import type { Participant } from '../store';
import { observer } from 'mobx-react-lite';

type Props = {
    stream: any | null;
    participants: Participant[];
    selfUserId?: string | null;
    localVideoOn: boolean;
    localAudioOn: boolean;
};

const VideoGrid = observer(({ stream, participants, selfUserId, localVideoOn, localAudioOn }: Props) => {
    const totalParticipants = (selfUserId ? 1 : 0) + participants.length;

    // Determine grid columns based on participant count
    const getGridClass = () => {
        if (totalParticipants <= 1) return 'grid-cols-1 max-w-4xl';
        if (totalParticipants <= 2) return 'grid-cols-1 md:grid-cols-2 max-w-6xl';
        if (totalParticipants <= 4) return 'grid-cols-2 max-w-6xl';
        if (totalParticipants <= 6) return 'grid-cols-2 md:grid-cols-3 max-w-7xl';
        if (totalParticipants <= 9) return 'grid-cols-3 max-w-7xl';
        return 'grid-cols-3 md:grid-cols-4 max-w-[1600px]';
    };

    return (
        <div className="flex-1 flex items-center justify-center p-4 overflow-y-auto min-h-0">
            <div className={`grid gap-4 w-full ${getGridClass()} auto-rows-[minmax(200px,1fr)] aspect-video md:aspect-auto h-full max-h-full`}>
                {/* Self view */}
                {stream && selfUserId && (
                    <VideoTile
                        key={selfUserId}
                        participant={{
                            userId: selfUserId,
                            displayName: 'You',
                            bVideoOn: localVideoOn,
                            bAudioOn: localAudioOn
                        }}
                        stream={stream}
                        isLocal={true}
                        className="w-full h-full"
                    />
                )}

                {/* Remote participants */}
                {participants.map((p) => (
                    <VideoTile
                        key={p.userId}
                        participant={p}
                        stream={stream}
                        className="w-full h-full"
                    />
                ))}
            </div>
        </div>
    );
});

export default VideoGrid;
