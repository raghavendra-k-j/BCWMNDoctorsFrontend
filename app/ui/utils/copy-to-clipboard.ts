import { toast, type ToastId } from "@/ui/components/toast";

export async function copyToClipboard(text: string, {message}: {message?: string} = {}): Promise<ToastId> {
    try {
        await navigator.clipboard.writeText(text);
        if (message) {
            return toast.success(message);
        }
        return undefined;
    } catch (error) {
        return toast.error("Failed to copy to clipboard");
    }
}
