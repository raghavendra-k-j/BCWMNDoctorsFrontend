import type { CallRoomStore } from "./store";

export class MiniPlayerStore {
    callRoomStore: CallRoomStore;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;
    }

    get t() {
        return this.callRoomStore.t;
    }


    get isPipSupported() {
        if ('documentPictureInPicture' in window) {
            console.log('Document PiP is supported');
        }
        else {
            console.log('Document PiP is not supported');
        }
    }

}
