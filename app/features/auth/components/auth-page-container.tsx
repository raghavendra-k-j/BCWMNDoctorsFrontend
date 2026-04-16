import { type AppError } from "@/core/error/app-error";
import { BrandLogoImage } from "@/features/shared/components/branding/brand-logo";
import { MobileRefreshButton } from "@/features/shared/components/mobile-refresh-button";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { SiteUserProfile } from "@/features/site/shared/components/site-user-profile";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/ui/components/empty/empty";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";
import { CircleAlert, Home } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

interface BaseProps {
  children?: React.ReactNode;
  className?: string;
}

//#region App Bar
/**
 * Top navigation bar containing the brand logo and user profile.
 * Used across all authentication pages for consistent navigation.
 * 
 * @param disableNavigation - When true, hides navigation actions in user profile dropdown
 */
export function AuthHeader({ className, disableNavigation = false }: { className?: string; disableNavigation?: boolean }) {
  return (
    <header
      className={cn(
        "shrink-0 h-16 px-4 lg:px-6",
        "flex items-center justify-between",
        "bg-surface border-b border-default shadow-sm",
        className
      )}
    >
      <Link to={siteHomeRoute} className="flex items-center">
        <BrandLogoImage className="h-9 lg:h-10 w-auto" />
      </Link>

      <div className="flex items-center gap-2 lg:gap-4">
        <MobileRefreshButton variant="light" />
        <SiteUserProfile disableNavigation={disableNavigation} />

        <div className="h-6 w-px bg-default/10 mx-1 hidden sm:block" />

        <Button variant="ghost" size="sm" asChild className="text-default hover:text-primary-600 hover:bg-primary-50">
          <Link to={siteHomeRoute} className="flex items-center gap-2">
            <Home className="size-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
//#endregion

//#region Page Layout
interface AuthPageProps extends BaseProps {
  contentClassName?: string;
  /** When true, disables navigation actions in the user profile dropdown */
  disableNavigation?: boolean;
}

/**
 * Main layout wrapper for authentication pages.
 * Handles the background, header placement, and scrollable content area.
 */
export function AuthPage({ children, className, contentClassName, disableNavigation = false }: AuthPageProps) {
  return (
    <div className={cn("flex flex-col h-full min-h-screen bg-neutral-50 relative overflow-hidden", className)}>
      <AuthHeader className="relative z-20" disableNavigation={disableNavigation} />
      <main
        className={cn("flex-1 overflow-y-auto relative z-10", contentClassName)}
        style={{ scrollbarGutter: "stable" }}
      >
        {children}
      </main>
    </div>
  );
}
//#endregion

//#region Content Containers
/**
 * A centered container with constrained width for page content.
 * Best for scrollable forms or information pages.
 */
export function AuthContent({ children, className }: BaseProps) {
  return (
    <div className={cn("w-full mx-auto px-4 py-6 lg:px-6 lg:py-8", className)}>
      {children}
    </div>
  );
}

/**
 * A container that vertically and horizontally centers its content.
 * Ideal for login forms, password resets, and error states.
 * Uses safe centering that doesn't cut off content when it overflows.
 */
export function AuthCenteredContent({ children, className }: BaseProps) {
  return (
    <div className="flex-1 flex justify-center min-h-full">
      <div className={cn("w-full max-w-sm py-6 px-4 lg:py-8 lg:px-6 lg:my-auto", className)}>
        {children}
      </div>
    </div>
  );
}
//#endregion

//#region Cards
/**
 * A glassmorphic card container for holding form content.
 * Provides the standard white-translucent background and shadow.
 */
export function AuthCard({ children, className }: BaseProps) {
  return (
    <div className={cn(
      "@container/authcard bg-white backdrop-blur-xl rounded-lg border border-default",
      "p-6 lg:p-8 shadow-xl shadow-neutral-200/50",
      className
    )}>
      {children}
    </div>
  );
}

interface AuthFormHeaderProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

/**
 * Standard header for authentication forms.
 * Displays an optional icon, title, and description text.
 */
export function AuthFormHeader({ title, description, icon, className }: AuthFormHeaderProps) {
  if (!title && !icon) return null;

  return (
    <div className={cn("mb-8 flex items-center gap-4", className)}>
      {icon && (
        <div className="p-3 bg-primary-50 rounded-xl shrink-0 text-primary-500 border border-primary-100/50">
          {icon}
        </div>
      )}
      <div>
        {title && (
          <h2 className="text-xl font-bold tracking-tight text-default leading-tight">
            {title}
          </h2>
        )}
        {description && (
          <p className="text-sm text-secondary mt-0.5">{description}</p>
        )}
      </div>
    </div>
  );
}

/**
 * A dedicated card component for forms.
 * Simply wraps content in an AuthCard.
 * Note: Use AuthFormHeader for the title/icon section.
 */
export function AuthFormCard({ children, className }: BaseProps) {
  return (
    <AuthCard className={className}>
      {children}
    </AuthCard>
  );
}
//#endregion

//#region Prebuilt Pages
/**
 * A ready-to-use page layout for simple, centered authentication forms.
 */
export function SimpleAuthPage({ children, className }: BaseProps) {
  return (
    <AuthPage contentClassName="flex flex-col">
      <AuthCenteredContent className={className}>
        {children}
      </AuthCenteredContent>
    </AuthPage>
  );
}

/**
 * A ready-to-use page layout for long or multi-step authentication forms.
 * Content is scrollable within the viewport.
 */
export function ScrollableAuthPage({ children, className }: BaseProps) {
  return (
    <AuthPage contentClassName="flex flex-col">
      <AuthContent className={cn("flex-1 flex flex-col", className)}>
        {children}
      </AuthContent>
    </AuthPage>
  );
}
//#endregion

//#region Feedback Components
/**
 * A centered loading spinner used for authentication pages.
 */
export function AuthPageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <Spinner />
    </div>
  );
}

/**
 * A centered error state used for authentication pages.
 * Displays the error message and a retry button.
 */
export function AuthPageError({ appError, onRetry }: { appError: AppError; onRetry: () => void }) {
  const { t } = useTranslation(baseNamespace);
  return (
    <div className="flex-1 flex items-center justify-center">
      <Empty>
        <EmptyMedia variant="icon" className="text-destructive bg-destructive/10">
          <CircleAlert />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>{appError.message}</EmptyTitle>
          <EmptyDescription>{appError.description}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="default" onClick={onRetry}>{t("actions.retry")}</Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
//#endregion
