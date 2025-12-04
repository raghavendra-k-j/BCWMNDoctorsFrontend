import { Button } from "@/ui/components/button/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/ui/components/dialog/dialog";
import { LogOut } from "lucide-react";

interface EndMeetingModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onLeave: () => void;
}

export function EndMeetingModal({ isOpen, onOpenChange, onLeave }: EndMeetingModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <LogOut className="size-5 text-destructive" />
                        Leave Meeting
                    </DialogTitle>
                    <DialogDescription>
                        Are you sure you want to leave the meeting? You can rejoin later if the meeting is still in progress.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button variant="destructive" onClick={onLeave}>
                        Leave Meeting
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
