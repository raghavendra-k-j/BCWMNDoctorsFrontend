import { useAppStore } from "@/features/app-shell/context";
import { cn } from "@/ui/utils/cn";

<<<<<<< HEAD
export function BrandLogoImage({ className, white = false }: { className?: string; white?: boolean }) {
=======
export function BrandLogoImage({ className }: { className?: string }) {
>>>>>>> feature/forgot-and-change-password
    const appStore = useAppStore();
    return (<img
        src={appStore.logoPath}
        alt="Logo"
<<<<<<< HEAD
        className={cn(white && "brightness-0 invert", className)}
=======
        className={className}
>>>>>>> feature/forgot-and-change-password
    />);
}

export type BrandLogoProps = {
    imageClassName?: string;
    textClassName?: string;
    containerClassName?: string;
<<<<<<< HEAD
    whiteLogo?: boolean;
    showImage?: boolean;
=======
>>>>>>> feature/forgot-and-change-password
};

export function BrandLogo({
    imageClassName,
    textClassName,
    containerClassName,
<<<<<<< HEAD
    whiteLogo = false,
    showImage = true,
=======
>>>>>>> feature/forgot-and-change-password
}: BrandLogoProps) {
    const appStore = useAppStore();
    return (
        <div className={cn("flex flex-row items-center gap-2", containerClassName)}>
<<<<<<< HEAD
            {showImage && (
                <img
                    src={appStore.logoPath}
                    alt="Logo"
                    className={cn("h-8 w-auto", whiteLogo && "brightness-0 invert", imageClassName)}
                />
            )}
            <div className={cn("text-lg lg:text-lg font-bold", whiteLogo ? "text-white hover:text-white" : "text-default hover:text-strong", textClassName)}>
=======
            <img
                src={appStore.logoPath}
                alt="Logo"
                className={cn("h-8 w-auto", imageClassName)}
            />
            <div className={cn("text-lg lg:text-2xl font-black text-primary hover:text-primary-700 font-branding", textClassName)}>
>>>>>>> feature/forgot-and-change-password
                {appStore.appName}
            </div>
        </div>
    );
}