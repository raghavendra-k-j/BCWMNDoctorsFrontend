import { errorToast, infoToast, type ToastId } from "@/ui/components/toast";
import { Copy } from "lucide-react";

/*
 * Utility function to copy text to clipboard and show a toast message
 * Code Review: COMPLETED
*/
export async function copyToClipboard(text: string, { message }: { message?: string } = {}): Promise<ToastId | undefined> {
    try {
        await navigator.clipboard.writeText(text);
        if (message) {
            return infoToast(message, { icon: (<Copy />) });
        }
        return undefined;
    } catch (error) {
        return errorToast("Failed to copy to clipboard", { icon: (<Copy />) });
    }
}
