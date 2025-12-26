import type { AppError } from "@/core/error/app-error";
import { BrandLogoImage } from "@/features/shared/components/branding/brand-logo";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/ui/components/empty/empty";
import { Spinner } from "@/ui/components/spinner";
import { BREAKPOINT_LG } from "@/ui/utils/breakpoints";
import { cn } from "@/ui/utils/cn";
import { Activity, Baby, CircleAlert, Cross, HeartPulse, Pill, Stethoscope, Syringe, Thermometer } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "react-responsive";
import { Link } from "react-router";

//#region AuthPageContainer
export function AuthPageContainer({ children, className }: { children: React.ReactNode, className?: string }) {
  const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });
  return (
    <div className={cn("flex-1 flex h-full overflow-y-hidden", isDesktop ? "flex-row" : "flex-col", className)}>
      {children}
    </div>
  );
}
//#endregion

//#region AuthPageHero
export function AuthPageHero({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle: string }) {
  const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });

  if (isDesktop) {
    return (
      <div className="flex flex-col w-[40%] xl:w-[35%] h-full relative bg-gradient-to-br from-primary-700 to-pblend-800 text-on-primary">
        <AuthBackgroundPattern />

        <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute bottom-20 left-10 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

        <div className="relative z-10 p-8 shrink-0">
          <Link to={siteHomeRoute}>
            <BrandLogoImage className="h-12 xl:h-14 w-auto" inverted />
          </Link>
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center p-8 overflow-y-auto scrollbar-transparent">
          <div className="rounded-full p-6 bg-white/10 mb-6 border border-white/20">
            <Icon className="size-10 xl:size-12 text-white" />
          </div>
          <h1 className="text-2xl xl:text-3xl font-bold text-white leading-tight mb-3 whitespace-pre-line">
            {title}
          </h1>
          <p className="text-base xl:text-lg text-on-primary-secondary max-w-sm">
            {subtitle}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-gradient-to-br from-primary-700 to-pblend-800 text-on-primary shrink-0">
      <AuthBackgroundPattern />
      <div className="relative z-10 flex items-center justify-center py-8 px-6">
        <Link to={siteHomeRoute}>
          <BrandLogoImage className="h-12 w-auto" inverted />
        </Link>
      </div>
    </div>
  );
}
//#endregion

//#region AuthMainContainer
export function AuthMainContainer({ children, className }: { children: React.ReactNode, className?: string }) {
  const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });

  if (isDesktop) {
    return (
      <div className={cn("flex-1 flex flex-col bg-surface overflow-y-auto p-6 xl:p-8", className)}>
        {children}
      </div>
    );
  }

  return (
    <div className={cn("flex-1 -mt-4 relative z-10 bg-surface rounded-t-3xl shadow-(--shadow-sheet) overflow-y-auto p-6", className)}>
      {children}
    </div>
  );
}
//#endregion

//#region AuthBackgroundPattern
function AuthBackgroundPattern() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-15">
      <HeartPulse className="absolute size-5 top-[8%] left-[12%]" />
      <Stethoscope className="absolute size-6 top-[15%] left-[75%]" />
      <Pill className="absolute size-4 top-[35%] left-[8%]" />
      <Baby className="absolute size-5 top-[45%] left-[85%]" />
      <Activity className="absolute size-5 top-[60%] left-[20%]" />
      <Thermometer className="absolute size-4 top-[70%] left-[70%]" />
      <Cross className="absolute size-5 top-[85%] left-[15%]" />
      <Syringe className="absolute size-4 top-[90%] left-[80%]" />
    </div>
  );
}
//#endregion

//#region AuthPageLoader
export function AuthPageLoader() {
  return (
    <Center>
      <Spinner />
    </Center>
  );
}
//#endregion

//#region AuthPageError
export function AuthPageError({ appError, onRetry }: { appError: AppError; onRetry: () => void }) {
  const { t } = useTranslation(baseNamespace);
  return (
    <Center>
      <Empty>
        <EmptyMedia variant="icon" className="text-destructive bg-destructive/10">
          <CircleAlert />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>{appError.message}</EmptyTitle>
          <EmptyDescription>{appError.description}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={onRetry}>{t("actions.retry")}</Button>
        </EmptyContent>
      </Empty>
    </Center>
  );
}
//#endregion