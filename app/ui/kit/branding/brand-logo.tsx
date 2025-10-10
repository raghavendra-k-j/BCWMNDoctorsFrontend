import { useAppStore } from "@/features/app-shell/context"
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";

export function BrandLogoImage({ className }: { className?: string }) {
    const appStore = useAppStore();
    return (<img
        src={appStore.logoPath}
        alt="Logo"
        className={className}
    />);
}

export type BrandLogoProps = {
    imageClassName?: string;
    textClassName?: string;
    containerClassName?: string;
};

export function BrandLogo({
    imageClassName,
    textClassName,
    containerClassName,
}: BrandLogoProps) {
    const appStore = useAppStore();
    return (
        <div className={cn("flex flex-row items-center gap-2", containerClassName)}>
            <img
                src={appStore.logoPath}
                alt="Logo"
                className={cn("h-8 w-auto", imageClassName)}
            />
            <div className={cn("text-lg lg:text-2xl font-black text-primary hover:text-primary-700 font-branding", textClassName)}>
                {appStore.appName}
            </div>
        </div>
    );
}