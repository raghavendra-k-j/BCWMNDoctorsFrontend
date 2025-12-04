import { makeAutoObservable } from 'mobx';

export type Participant = {
    userId: string;
    displayName?: string;
    bAudioOn?: boolean;
    bVideoOn?: boolean;
};

export type ChatMessage = {
    id: string;
    sender: { userId: string; name: string };
    message?: string;
    timestamp: number;
    isSelf: boolean;
    file?: {
        name: string;
        size: number;
        fileUrl: string;
        type: string;
    };
};

export class VideoCallStore {
    client: any = null;
    chatClient: any = null;
    stream: any = null;
    joined: boolean = false;
    participants: Participant[] = [];
    messages: ChatMessage[] = [];
    cameras: MediaDeviceInfo[] = [];
    microphones: MediaDeviceInfo[] = [];
    speakers: MediaDeviceInfo[] = [];
    selectedCameraId: string | null = null;
    selectedMicId: string | null = null;
    selectedSpeakerId: string | null = null;
    localAudioOn: boolean = false;
    localVideoOn: boolean = false;

    // UI State
    isSidePanelOpen: boolean = false;
    activeSidePanelTab: 'people' | 'chat' = 'people';

    constructor() {
        makeAutoObservable(this);
    }

    setClient(client: any) {
        this.client = client;
    }
    setChatClient(client: any) {
        this.chatClient = client;
    }
    setStream(stream: any) {
        this.stream = stream;
    }
    setJoined(joined: boolean) {
        this.joined = joined;
    }
    setDevices({ cameras, microphones, speakers }: { cameras: MediaDeviceInfo[]; microphones: MediaDeviceInfo[]; speakers: MediaDeviceInfo[] }) {
        this.cameras = cameras;
        this.microphones = microphones;
        this.speakers = speakers;
    }
    setSelectedCameraId(id: string | null) {
        this.selectedCameraId = id;
    }
    setSelectedMicId(id: string | null) {
        this.selectedMicId = id;
    }
    setSelectedSpeakerId(id: string | null) {
        this.selectedSpeakerId = id;
    }
    setLocalAudioOn(v: boolean) {
        this.localAudioOn = v;
    }
    setLocalVideoOn(v: boolean) {
        this.localVideoOn = v;
    }
    addParticipants(items: Participant[]) {
        const byId = new Set(this.participants.map((p) => p.userId));
        const newItems = items.filter((p) => !byId.has(p.userId));
        if (newItems.length) this.participants = [...this.participants, ...newItems];
    }
    removeParticipantsByIds(ids: string[]) {
        this.participants = this.participants.filter((p) => !ids.includes(p.userId));
    }
    updateParticipant(userId: string, patch: Partial<Participant>) {
        this.participants = this.participants.map((p) => (p.userId === userId ? { ...p, ...patch } : p));
    }
    addMessage(msg: ChatMessage) {
        this.messages.push(msg);
    }

    // UI Actions
    toggleSidePanel() {
        this.isSidePanelOpen = !this.isSidePanelOpen;
    }
    setSidePanelTab(tab: 'people' | 'chat') {
        this.activeSidePanelTab = tab;
        if (!this.isSidePanelOpen) this.isSidePanelOpen = true;
    }
    closeSidePanel() {
        this.isSidePanelOpen = false;
    }

    reset() {
        this.client = null;
        this.chatClient = null;
        this.stream = null;
        this.joined = false;
        this.participants = [];
        this.messages = [];
        this.cameras = [];
        this.microphones = [];
        this.speakers = [];
        this.selectedCameraId = null;
        this.selectedMicId = null;
        this.selectedSpeakerId = null;
        this.localAudioOn = false;
        this.localVideoOn = false;
        this.isSidePanelOpen = false;
        this.activeSidePanelTab = 'people';
    }
}

export function createVideoCallStore() {
    return new VideoCallStore();
}
