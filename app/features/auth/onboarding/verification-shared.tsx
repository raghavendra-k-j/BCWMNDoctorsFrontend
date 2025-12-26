import { Button } from "@/ui/components/button/button";

//#region OrDivider
export function OrDivider() {
    return (
        <div className="flex items-center gap-4 my-4">
            <div className="flex-1 h-px bg-border-default" />
            <span className="text-xs text-tertiary uppercase">or</span>
            <div className="flex-1 h-px bg-border-default" />
        </div>
    );
}
//#endregion

//#region SkipButton
export function SkipButton({ onClick, label = "Skip for now" }: { onClick: () => void; label?: string }) {
    return (
        <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={onClick}
        >
            {label}
        </Button>
    );
}
//#endregion

//#region ChangeLinkButton
export function ChangeLinkButton({ onClick, label }: { onClick: () => void; label: string }) {
    return (
        <div className="flex justify-end">
            <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto p-0"
                onClick={onClick}
            >
                {label}
            </Button>
        </div>
    );
}
//#endregion
