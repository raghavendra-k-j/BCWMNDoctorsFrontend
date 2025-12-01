import { Button } from "@/ui/components/button/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/ui/components/dialog/dialog";
import { Clock } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";

export const TimeoutModal = observer(() => {
    const store = useMeetingStore();
    const { isMeetingEnded, isTimeoutDismissed } = store.timerStore;
    const isHost = store.meetingDetails?.isHost;

    if (!isMeetingEnded || !isHost || isTimeoutDismissed) return null;

    return (
        <Dialog open={true}>
            <DialogContent className="sm:max-w-[425px]" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-destructive">
                        <Clock className="size-5" />
                        Meeting Time Ended
                    </DialogTitle>
                    <DialogDescription>
                        The scheduled time for this meeting has ended. As the host, you can choose to end the meeting for everyone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="flex-col sm:flex-row gap-2">
                    <Button
                        variant="outline"
                        onClick={() => store.timerStore.dismissTimeout()}
                        className="w-full sm:w-auto"
                    >
                        Continue Meeting
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={() => store.sessionStore.leaveMeeting({ endMeeting: true })}
                        className="w-full sm:w-auto"
                    >
                        End Meeting for All
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
});
