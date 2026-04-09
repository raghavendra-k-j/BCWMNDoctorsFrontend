import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { useEffect, useState } from "react";
import { registerGuideOpener } from "./guide-opener";

export function SpeakingGuideDialog() {
    const [open, setOpen] = useState(false);

    useEffect(() => registerGuideOpener(() => setOpen(true)), []);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Speaking Guide</DialogTitle>
                </DialogHeader>
                {/* Speaking guide content will be added here */}
            </DialogContent>
        </Dialog>
    );
}
