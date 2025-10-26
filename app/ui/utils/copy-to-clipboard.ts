import { toast } from "sonner";

export async function copyToClipboard(text: string, {message}: {message?: string} = {}) {
    try {
        await navigator.clipboard.writeText(text);
        if (message) {
            toast.success(message);
        }
    } catch (error) {
        toast.error("Failed to copy to clipboard");
    }
}
