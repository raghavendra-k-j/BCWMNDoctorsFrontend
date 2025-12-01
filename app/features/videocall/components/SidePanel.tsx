import React from 'react';
import { useVideoCallStore } from '../context';
import { observer } from 'mobx-react-lite';
import { X, Search, Mic, MicOff, Send, Paperclip, FileText, Download } from 'lucide-react';
import { Button } from '@/ui/components/button/button';
import { Input } from '@/ui/components/input/input';

const SidePanel = observer(() => {
    const store = useVideoCallStore();

    if (!store.isSidePanelOpen) return null;

    return (
        <div className="w-80 bg-white border-l h-full flex flex-col shadow-xl z-40 animate-in slide-in-from-right duration-300 absolute right-0 top-0 bottom-20">
            <div className="p-4 flex items-center justify-between border-b">
                <h2 className="font-semibold text-lg">
                    {store.activeSidePanelTab === 'people' ? 'People' : 'Chat'}
                </h2>
                <button onClick={() => store.closeSidePanel()} className="p-1 hover:bg-gray-100 rounded-full">
                    <X size={20} className="text-gray-500" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
                {store.activeSidePanelTab === 'people' && (
                    <div className="space-y-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <Input placeholder="Search for people" className="pl-9 bg-gray-50 border-gray-200" />
                        </div>

                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">In Meeting</p>

                            {/* Self */}
                            <div className="flex items-center justify-between py-2 group">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium">
                                        You
                                    </div>
                                    <span className="text-sm font-medium">You (Host)</span>
                                </div>
                                <div className="text-gray-500">
                                    {store.localAudioOn ? <Mic size={16} /> : <MicOff size={16} className="text-red-500" />}
                                </div>
                            </div>

                            {/* Others */}
                            {store.participants.map(p => (
                                <div key={p.userId} className="flex items-center justify-between py-2 group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-medium">
                                            {p.displayName?.charAt(0).toUpperCase() || '?'}
                                        </div>
                                        <span className="text-sm font-medium">{p.displayName || 'Guest'}</span>
                                    </div>
                                    <div className="text-gray-500">
                                        {p.bAudioOn ? <Mic size={16} /> : <MicOff size={16} className="text-red-500" />}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {store.activeSidePanelTab === 'chat' && (
                    <div className="flex flex-col h-full">
                        {/* Messages List */}
                        <div className="flex-1 overflow-y-auto space-y-4 p-1">


                            {store.messages.map((msg) => (
                                <div key={msg.id} className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}>
                                    <div className="flex items-baseline gap-2 mb-1">
                                        <span className="text-xs font-semibold text-gray-700">{msg.isSelf ? 'You' : msg.sender.name}</span>
                                        <span className="text-[10px] text-gray-400">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>

                                    {msg.message && (
                                        <div className={`px-3 py-2 rounded-lg text-sm max-w-[85%] ${msg.isSelf ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                                            {msg.message}
                                        </div>
                                    )}

                                    {msg.file && (
                                        <div className={`p-3 rounded-lg border text-sm max-w-[85%] flex items-center gap-3 ${msg.isSelf ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                                            <div className="bg-white p-2 rounded border">
                                                <FileText size={20} className="text-gray-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="font-medium truncate">{msg.file.name}</div>
                                                <div className="text-xs text-gray-500">{(msg.file.size / 1024).toFixed(1)} KB</div>
                                            </div>
                                            {!msg.isSelf && (
                                                <button
                                                    onClick={() => store.chatClient?.downloadFile(msg.id, msg.file?.fileUrl)}
                                                    className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                                                    title="Download"
                                                >
                                                    <Download size={16} />
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="mt-4 pt-4 border-t">
                            <form
                                onSubmit={async (e) => {
                                    e.preventDefault();
                                    const form = e.target as HTMLFormElement;
                                    const input = form.elements.namedItem('message') as HTMLInputElement;
                                    const val = input.value.trim();
                                    if (!val || !store.chatClient) return;

                                    try {
                                        await store.chatClient.sendToAll(val);

                                        // Manually add self message since SDK might not echo it
                                        const currentUser = store.client?.getCurrentUserInfo();
                                        if (currentUser) {
                                            store.addMessage({
                                                id: Date.now().toString(),
                                                sender: { userId: currentUser.userId, name: currentUser.userName || 'You' },
                                                message: val,
                                                timestamp: Date.now(),
                                                isSelf: true
                                            });
                                        }

                                        input.value = '';
                                    } catch (err) {
                                        console.error('Failed to send message', err);
                                    }
                                }}
                                className="flex gap-2"
                            >
                                <div className="relative flex-1">
                                    <Input
                                        name="message"
                                        placeholder="Send a message..."
                                        className="pr-10"
                                        autoComplete="off"
                                    />
                                    <input
                                        type="file"
                                        className="hidden"
                                        id="chat-file-input"
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (!file || !store.chatClient) return;
                                            try {
                                                // 0 usually targets all in Zoom SDK context for chat
                                                await store.chatClient.sendFile(file, 0);
                                            } catch (err) {
                                                console.error('Failed to send file', err);
                                            }
                                            e.target.value = '';
                                        }}
                                    />
                                    <label
                                        htmlFor="chat-file-input"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 cursor-pointer rounded-full hover:bg-gray-100"
                                    >
                                        <Paperclip size={18} />
                                    </label>
                                </div>
                                <Button type="submit" size="icon" className="shrink-0">
                                    <Send size={18} />
                                </Button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
});

export default SidePanel;
