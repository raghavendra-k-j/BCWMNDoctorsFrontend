import { useAppStore } from "@/features/app-shell/context";
import { cn } from "@/ui/utils/cn";

export function BrandLogoImage({ className, white = false }: { className?: string; white?: boolean }) {
    const appStore = useAppStore();
    return (<img
        src={appStore.logoPath}
        alt="Logo"
        className={cn(white && "brightness-0 invert", className)}
    />);
}

export type BrandLogoProps = {
    imageClassName?: string;
    textClassName?: string;
    containerClassName?: string;
    whiteLogo?: boolean;
    showImage?: boolean;
    hideText?: boolean;
};

export function BrandLogo({
    imageClassName,
    textClassName,
    containerClassName,
    whiteLogo = false,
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
                    className={cn("h-8 w-auto", whiteLogo && "brightness-0 invert", imageClassName)}
                />
            )}
            <div className={cn(
                "text-lg lg:text-2xl font-bold",
                whiteLogo ? "text-white hover:text-white" : "text-default hover:text-strong",
                hideText && "sr-only",
                textClassName)}>
                {appStore.appName}
            </div>
        </div>
    );
}