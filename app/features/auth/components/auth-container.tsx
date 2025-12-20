import { BrandLogoImage } from "@/features/shared/components/branding/brand-logo";
import { getSiteHomePath } from "@/features/shared/utils/site-nav-utils";
import { facilityConfig } from "@/core/config/facility-config";
import { cn } from "@/ui/utils/cn";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { authNamespace } from "@/i18n/namespaces";
import { ArrowLeft, Baby, Stethoscope } from "lucide-react";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";

// This layout handles the authentication screens with a responsive design.
// On desktop, it shows a split screen with a hero image on the left and form on the right.
// On mobile, it simplifies to a stacked layout with a branded header.
// Both sections are designed to fill the viewport height while allowing scrolling if content overflows.

type AuthVariant = "staff" | "patient";

interface SplitAuthContainerProps {
  children: React.ReactNode;
  variant?: AuthVariant;
  heroTitle?: string;
  heroSubtitle?: string;
  heroIcon?: React.ElementType;
}

// The main container component that orchestrates the layout.
// It wraps the content in a scrollable view to handle smaller screens or landscape mobile orientations gracefully.
export function SplitAuthContainer({ children, variant = "staff", heroTitle, heroSubtitle, heroIcon }: SplitAuthContainerProps) {
  return (
    <div className="h-screen overflow-y-auto">
      {/* 
        This wrapper ensures the layout takes up at least the full screen height.
        The inner sections will stack vertically on mobile and side-by-side on desktop (lg breakpoint).
      */}
      <div className="flex flex-col lg:flex-row min-h-screen">
        <DesktopHeroSection variant={variant} heroTitle={heroTitle} heroSubtitle={heroSubtitle} heroIcon={heroIcon} />
        <FormSection variant={variant}>{children}</FormSection>
      </div>
    </div>
  );
}

// The left-side hero section, visible only on desktop screens.
// It provides visual context and branding specific to the user type (Staff or Patient).
function DesktopHeroSection({ variant, heroTitle, heroSubtitle, heroIcon: HeroIcon }: { variant: AuthVariant; heroTitle?: string; heroSubtitle?: string; heroIcon?: React.ElementType }) {
  const { t } = useTranslation(authNamespace);
  const isPatient = variant === "patient";
  
  const title = heroTitle || (isPatient ? t("patientLogin.hero.title") : t("staffLogin.hero.title"));
  const subtitle = heroSubtitle || (isPatient ? t("patientLogin.hero.subtitle") : t("staffLogin.hero.subtitle"));

  return (
    <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] flex-col min-h-screen p-8 xl:p-12 relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-indigo-800">
      {/* Subtle background pattern overlay */}
      <div className="absolute inset-0 opacity-10">
        <div 
          className="absolute inset-0" 
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} 
        />
      </div>

      {/* Decorative blurred shapes to add depth */}
      <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      <div className="absolute bottom-20 left-10 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

      {/* Brand Logo at the top */}
      <div className="relative z-10 shrink-0">
        <Link to={getSiteHomePath()} className="inline-block">
          <BrandLogoImage className="h-12 xl:h-14 w-auto brightness-0 invert" />
        </Link>
      </div>

      {/* Main hero content centered vertically */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center py-8">
        <div className="mb-6">
          <div className="w-20 h-20 xl:w-24 xl:h-24 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/25">
            {HeroIcon ? (
              <HeroIcon className="size-10 xl:size-12 text-white" />
            ) : isPatient ? (
              <Baby className="size-10 xl:size-12 text-white" />
            ) : (
              <Stethoscope className="size-10 xl:size-12 text-white" />
            )}
          </div>
        </div>

        <h1 className="text-2xl xl:text-3xl 2xl:text-4xl font-bold text-white leading-tight mb-3 whitespace-pre-line">
          {title}
        </h1>
        <p className="text-base xl:text-lg text-white/80 max-w-sm">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

// The form section takes up the right side on desktop or the full screen on mobile.
// On mobile, it displays a specialized header and uses a card-like appearance with a curved top.
function FormSection({ children, variant }: { children: React.ReactNode; variant: AuthVariant }) {
  const { t } = useTranslation(authNamespace);
  const currentYear = new Date().getFullYear();

  return (
    <div className="w-full lg:w-1/2 xl:w-[45%] flex flex-col min-h-screen">
      <MobileHeader />

      {/* Mobile-specific layout structure */}
      <div className="lg:hidden flex-1 -mt-6 relative z-10 flex flex-col">
        <div className="bg-surface rounded-t-3xl shadow-lg flex-1 px-6 pt-8 pb-6 flex flex-col">
          <div className="w-full max-w-[400px] mx-auto flex-1">
            {children}
          </div>
          
          <div className="mt-8 text-center shrink-0">
            <p className="text-xs text-muted">
              {t("footer.copyright", { year: currentYear, brandName: facilityConfig.brandName })}
            </p>
          </div>
        </div>
      </div>

      {/* Desktop-specific layout structure */}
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

        <div className="flex-1 flex flex-col justify-center px-12 xl:px-16 py-8">
          <div className="w-full max-w-[400px] mx-auto">
            {children}
          </div>
        </div>

        {/* Desktop footer with legal links */}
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

// A simplified header shown only on mobile devices.
function MobileHeader() {
  return (
    <div className="lg:hidden relative min-h-[200px] bg-gradient-to-br from-primary-600 via-primary-700 to-indigo-800 text-white shrink-0 pb-10">
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div className="relative z-10 flex justify-center items-center h-full pt-10">
        <Link to={getSiteHomePath()}>
          <BrandLogoImage className="h-14 w-auto brightness-0 invert" />
        </Link>
      </div>
    </div>
  );
}

// Standard header for authentication forms (Login, Forgot Password, etc).
// Supports an optional title, description, and badge.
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

// A centered card container used for single-purpose auth pages like Account Setup.
export function AuthCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="w-full max-w-[400px] mx-auto px-4">
      <div
        className={cn(
          "bg-surface shadow-xl border border-neutral-200/60 rounded-xl p-5 sm:p-6",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

