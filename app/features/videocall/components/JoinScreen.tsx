import React, { useState } from 'react';
import { useVideoCallStore } from '../context';
import { Button } from '@/ui/components/button/button';
import { Input } from '@/ui/components/input/input';
import { Video, Mic, VideoOff, MicOff } from 'lucide-react';

type Props = {
    onJoin: (topic: string, token: string, name: string) => void;
};

export default function JoinScreen({ onJoin }: Props) {
    const store = useVideoCallStore();
    const [topic, setTopic] = useState('demo-topic');
    const [token, setToken] = useState('');
    const [name, setName] = useState('Guest');
    const [isMicOn, setIsMicOn] = useState(false);
    const [isVideoOn, setIsVideoOn] = useState(false);

    const handleJoin = () => {
        if (!topic || !name) return;
        // In a real app, we might init devices here too
        onJoin(topic, token, name);
    };

    return (
        <div className="min-h-screen bg-[#202124] flex items-center justify-center p-4 text-white font-sans">
            <div className="max-w-4xl w-full grid md:grid-cols-2 gap-8 items-center">

                {/* Left: Preview (Placeholder) */}
                <div className="space-y-4">
                    <div className="aspect-video bg-[#3c4043] rounded-lg flex items-center justify-center relative overflow-hidden shadow-2xl">
                        <div className="text-gray-400">Camera is off</div>

                        {/* Preview Controls */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4">
                            <button
                                onClick={() => setIsMicOn(!isMicOn)}
                                className={`p-3 rounded-full ${isMicOn ? 'bg-[#3c4043] border border-gray-500' : 'bg-red-500 border-none'}`}
                            >
                                {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
                            </button>
                            <button
                                onClick={() => setIsVideoOn(!isVideoOn)}
                                className={`p-3 rounded-full ${isVideoOn ? 'bg-[#3c4043] border border-gray-500' : 'bg-red-500 border-none'}`}
                            >
                                {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right: Join Form */}
                <div className="space-y-6">
                    <div className="text-center md:text-left">
                        <h1 className="text-3xl font-normal mb-2">Ready to join?</h1>
                        <p className="text-gray-400">Enter the meeting details below.</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Display Name</label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="bg-[#3c4043] border-none text-white placeholder:text-gray-500 h-12"
                                placeholder="Your name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Meeting Topic</label>
                            <Input
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                className="bg-[#3c4043] border-none text-white placeholder:text-gray-500 h-12"
                                placeholder="Topic"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">JWT Token (Optional/Dev)</label>
                            <Input
                                value={token}
                                onChange={(e) => setToken(e.target.value)}
                                className="bg-[#3c4043] border-none text-white placeholder:text-gray-500 h-12"
                                placeholder="Paste JWT here"
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 justify-center md:justify-start">
                        <Button
                            onClick={handleJoin}
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8 h-12 text-base"
                        >
                            Join now
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
