import { useAppStore } from "@/features/app-shell/context";
import { OverflowText } from "@/ui/components/overflow-text";
import { TruncatedText } from "@/ui/components/truncated-text";
import { cn } from "@/ui/utils/cn";

export function BrandLogoImage({ className, inverted = false }: { className?: string; inverted?: boolean }) {
    const appStore = useAppStore();
    return (<img
        src={appStore.logoPath}
        alt="Logo"
        className={cn(inverted && "brightness-0 invert", className)}
    />);
}

export type BrandLogoProps = {
    imageClassName?: string;
    textClassName?: string;
    containerClassName?: string;
    inverted?: boolean;
    showImage?: boolean;
    hideText?: boolean;
};

export function BrandTextLogo({ className }: { className?: string }) {
    const appStore = useAppStore();
    return (
        <TruncatedText
            className={cn("min-w-0 max-w-full text-sm lg:text-base font-bold tracking-tight", className)}
        >{appStore.appName}</TruncatedText>
    );
}

export function BrandLogo({
    imageClassName,
    textClassName,
    containerClassName,
    inverted = false,
    showImage = true,
    hideText = true,
}: BrandLogoProps) {
    const appStore = useAppStore();
    return (
        <div className={cn("flex flex-row items-center gap-2", containerClassName)}>
            {showImage && (
                <img
                    src={appStore.logoPath}
                    alt="Logo"
                    className={cn("h-8 w-auto", inverted && "brightness-0 invert", imageClassName)}
                />
            )}
            {!hideText && (
                <OverflowText
                    text={appStore.appName}
                    maxWidth="12rem"
                    className={cn(
                        "text-lg lg:text-2xl font-bold",
                        inverted ? "text-white hover:text-white" : "text-default hover:text-strong",
                        textClassName
                    )}
                />
            )}
        </div>
    );
}
