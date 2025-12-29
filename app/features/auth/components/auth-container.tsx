import { facilityConfig } from "@/core/config/facility-config";
import type { AppError } from "@/core/error/app-error";
import { BrandLogoImage } from "@/features/shared/components/branding/brand-logo";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { getSiteHomePath } from "@/features/shared/utils/site-nav-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/ui/components/empty/empty";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

//#region AuthPageContainer
export type AuthPageContainerProps = {
  children: React.ReactNode;
  hero: React.ReactNode;
  formClassName?: string;
  heroClassNameLg?: string;
  heroClassNameXl?: string;
};

export function AuthPageContainer({
  children,
  hero,
  formClassName,
  heroClassNameLg,
  heroClassNameXl,
}: AuthPageContainerProps) {
  const formMaxWidth = cn("max-w-[400px]", formClassName);
  const heroWidthLg = cn("w-[40%]", heroClassNameLg);
  const heroWidthXl = cn("xl:w-[40%]", heroClassNameXl);

  return (
    <div className="h-screen overflow-hidden lg:flex lg:flex-row">
      <DesktopHeroSection hero={hero} widthLg={heroWidthLg} widthXl={heroWidthXl} />
      <FormSection formMaxWidth={formMaxWidth}>
        {children}
      </FormSection>
    </div>
  );
}
//#endregion

//#region DesktopHeroSection
function DesktopHeroSection({ hero, widthLg, widthXl }: { hero: React.ReactNode; widthLg: string; widthXl: string }) {
  return (
    <div
      className={cn(
        "hidden lg:flex flex-col h-screen sticky top-0 p-8 xl:p-12 relative overflow-y-auto bg-gradient-to-br from-primary-600 via-primary-700 to-pblend-800",
        widthLg,
        widthXl
      )}
    >
      <AuthBackgroundPattern />
      <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      <div className="absolute bottom-20 left-10 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

      <div className="relative z-10 shrink-0">
        <Link to={getSiteHomePath()} className="inline-block">
          <BrandLogoImage className="h-12 xl:h-14 w-auto brightness-0 invert" />
        </Link>
      </div>

      {hero}
    </div>
  );
}
//#endregion

//#region AuthHeroContent
export function AuthHeroContent({
  title,
  subtitle,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  icon: React.ElementType;
}) {
  return (
    <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center py-8">
      <div className="mb-6">
        <div className="w-20 h-20 xl:w-24 xl:h-24 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/25">
          <Icon className="size-10 xl:size-12 text-white" />
        </div>
      </div>

      <h1 className="text-2xl xl:text-3xl 2xl:text-4xl font-bold text-white leading-tight mb-3 whitespace-pre-line">
        {title}
      </h1>
      <p className="text-base xl:text-lg text-white/80 max-w-sm">
        {subtitle}
      </p>
    </div>
  );
}
//#endregion

//#region FormSection
function FormSection({ children, formMaxWidth }: { children: React.ReactNode; formMaxWidth: string }) {
  const { t } = useTranslation(authNamespace);
  const currentYear = new Date().getFullYear();

  return (
    <div className="w-full flex flex-col min-h-screen lg:h-screen lg:overflow-y-auto flex-1">
      <MobileHeader />

      <div className="lg:hidden flex-1 -mt-6 relative z-10 flex flex-col">
        <div className="bg-surface rounded-t-3xl shadow-lg flex-1 px-6 pt-8 pb-6 flex flex-col">
          <div className="w-full max-w-[400px] mx-auto flex-1">
            {children}
          </div>

          <div className="mt-8 text-center shrink-0 space-y-2">
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs">
              <a
                href={facilityConfig.legalLinks.termsOfService}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary hover:text-primary transition-colors"
              >
                {t("legal.tac")}
              </a>
              <span className="text-neutral-300">•</span>
              <a
                href={facilityConfig.legalLinks.privacyPolicy}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary hover:text-primary transition-colors"
              >
                {t("legal.privacy")}
              </a>
              <span className="text-neutral-300">•</span>
              <a
                href={facilityConfig.legalLinks.refundPolicy}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary hover:text-primary transition-colors"
              >
                {t("legal.refund")}
              </a>
            </div>
            <p className="text-xs text-muted">
              {t("footer.copyright", { year: currentYear, brandName: facilityConfig.brandName })}
            </p>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex flex-col flex-1 bg-surface">
        <div className="flex justify-end px-6 pt-6 shrink-0">
          <a
            href={siteHomeRoute}
            className="inline-flex items-center gap-1.5 text-sm text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>{t("links.home")}</span>
          </a>
        </div>

        <div className="flex-1 flex flex-col justify-center px-8 xl:px-12 py-8">
          <div className={cn("w-full mx-auto", formMaxWidth)}>
            {children}
          </div>
        </div>

        <footer className="py-4 px-4 text-center border-t border-neutral-200/60 shrink-0">
          <div className="space-y-2">
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs">
              <a
                href={facilityConfig.legalLinks.termsOfService}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary hover:text-primary transition-colors"
              >
                {t("legal.tac")}
              </a>
              <span className="text-neutral-300">•</span>
              <a
                href={facilityConfig.legalLinks.privacyPolicy}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary hover:text-primary transition-colors"
              >
                {t("legal.privacy")}
              </a>
              <span className="text-neutral-300">•</span>
              <a
                href={facilityConfig.legalLinks.refundPolicy}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary hover:text-primary transition-colors"
              >
                {t("legal.refund")}
              </a>
            </div>
            <p className="text-xs text-muted">
              {t("footer.copyright", { year: currentYear, brandName: facilityConfig.brandName })}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
//#endregion

//#region MobileHeader
function MobileHeader() {
  return (
    <div className="lg:hidden relative min-h-[100px] bg-gradient-to-br from-primary-600 via-primary-700 to-pblend-800 text-on-primary shrink-0">
      <AuthBackgroundPattern />
      <div className="relative z-10 flex justify-center items-center h-full py-10">
        <Link to={siteHomeRoute}>
          <BrandLogoImage className="h-14 w-auto brightness-0 invert" />
        </Link>
      </div>
    </div>
  );
}
//#endregion

//#region AuthCardHeader
export function AuthCardHeader({
  title,
  description,
  badge,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div className="mb-5 text-start">
      {badge && <div className="mb-3">{badge}</div>}
      {title && (
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-strong">
          {title}
        </h1>
      )}
      {description && (
        <p className="text-sm text-secondary mt-1 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
//#endregion

//#region AuthBackgroundPattern
function AuthBackgroundPattern() {
  return (
    <div className="absolute inset-0 opacity-10">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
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