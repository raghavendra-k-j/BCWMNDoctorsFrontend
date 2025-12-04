import { CallRoomRoot } from "./page-components";
import { CallRoomStreamArea } from "./room-stream-area";
import { CallRoomFooter } from "./room-footer";

export function CallRoomMain() {
    return (<CallRoomRoot className="flex flex-col">
        <CallRoomStreamArea />
        <CallRoomFooter />
    </CallRoomRoot>);
}