import type { CallRoomStore } from "./store";

export class ParticipantManageStore {
    callRoomStore: CallRoomStore;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;
    }

    get t() {
        return this.callRoomStore.t;
    }

}