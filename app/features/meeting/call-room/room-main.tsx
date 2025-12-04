import { CallRoomRoot } from "./page-components";
import { CallRoomFooter } from "./room-footer";
import { CallRoomStreamArea } from "./room-stream-area";

export function CallRoomMain() {
    return (<CallRoomRoot className="flex flex-col">
        <CallRoomStreamArea />
        <CallRoomFooter />
    </CallRoomRoot>);
}