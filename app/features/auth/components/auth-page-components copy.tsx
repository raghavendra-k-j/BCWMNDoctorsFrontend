// import { facilityConfig } from "@/core/config/facility-config";
// import type { AppError } from "@/core/error/app-error";
// import { BrandLogoImage } from "@/features/shared/components/branding/brand-logo";
// import { siteHomeRoute } from "@/features/shared/routes/site-routes";
// import { authNamespace, baseNamespace } from "@/i18n/namespaces";
// import { Button } from "@/ui/components/button";
// import { Center } from "@/ui/components/center";
// import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/ui/components/empty/empty";
// import { Spinner } from "@/ui/components/spinner";
// import { BREAKPOINT_LG } from "@/ui/utils/breakpoints";
// import { cn } from "@/ui/utils/cn";
// import { Activity, BriefcaseMedical, CircleAlert, CircleCheckBig, FileCheck, Heart, HeartPulse, KeyRound, Mail, Pill, Smartphone, Stethoscope, UserCircle } from "lucide-react";
// import { useTranslation } from "react-i18next";
// import { useMediaQuery } from "react-responsive";
// import { Link } from "react-router";

// //#region AuthPageContainer
// export function AuthPageContainer({ children, className }: { children: React.ReactNode, className?: string }) {
//   const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });

//   if (isDesktop) {
//     return (
//       <div className={cn("bg-surface flex-1 flex flex-row h-full overflow-y-hidden", className)}>
//         {children}
//       </div>
//     );
//   }

//   // Mobile: Use grid to create overlap naturally
//   return (
//     <div className={cn("bg-surface flex-1 grid grid-rows-[auto_1fr] h-full overflow-y-hidden", className)}>
//       {children}
//     </div>
//   );
// }
// //#endregion

// //#region AuthPageHero
// interface AuthPageHeroProps {
//   heroContent?: {
//     icon: React.ElementType;
//     title: string;
//     subtitle: string;
//   };
//   children?: React.ReactNode;
//   centerLogo?: boolean;
// }

// export function AuthPageHero({ heroContent, children, centerLogo = true }: AuthPageHeroProps) {
//   const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });
//   const hasHeroContent = children || heroContent;
//   const shouldCenterLogo = centerLogo && !hasHeroContent;

//   const renderHeroContent = () => {
//     if (children) return children;
//     if (!heroContent) return null;

//     const Icon = heroContent.icon;
//     return (
//       <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center p-8 overflow-y-auto scrollbar-transparent">
//         <div className="rounded-full p-6 bg-white/10 mb-6 border border-white/20">
//           <Icon className="size-10 xl:size-12 text-on-primary" />
//         </div>
//         <h1 className="text-2xl xl:text-3xl font-bold text-on-primary leading-tight mb-3 whitespace-pre-line">
//           {heroContent.title}
//         </h1>
//         <p className="text-base xl:text-lg text-on-primary-secondary max-w-sm">
//           {heroContent.subtitle}
//         </p>
//       </div>
//     );
//   };

//   if (isDesktop) {
//     return (
//       <div className="flex flex-col w-[40%] xl:w-[35%] h-full relative bg-gradient-to-br from-primary-700 to-primary-900 text-on-primary">
//         <AuthBackgroundPattern />

//         <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
//         <div className="absolute bottom-20 left-10 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

//         <div className={cn(
//           "relative z-10 p-8 shrink-0",
//           shouldCenterLogo && "flex-1 flex items-center justify-center"
//         )}>
//           <Link to={siteHomeRoute}>
//             <BrandLogoImage className={cn(
//               "w-auto",
//               shouldCenterLogo ? "h-16 xl:h-20" : "h-12 xl:h-14"
//             )} inverted />
//           </Link>
//         </div>

//         {renderHeroContent()}
//       </div>
//     );
//   }

//   return (
//     <div className="relative bg-gradient-to-br from-primary-700 to-primary-900 text-on-primary row-start-1 row-end-2 pb-6 shrink-0">
//       <AuthBackgroundPattern />
//       <div className="relative z-10 flex items-center justify-center py-6 px-6">
//         <Link to={siteHomeRoute}>
//           <BrandLogoImage className="h-12 w-auto" inverted />
//         </Link>
//       </div>
//     </div>
//   );
// }
// //#endregion

// //#region AuthMainContainer
// export function AuthMainContainer({ children, className }: { children: React.ReactNode, className?: string }) {
//   const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });

//   if (isDesktop) {
//     return (
//       <div className={cn("bg-surface flex-1 flex flex-col overflow-y-auto p-6 xl:p-8", className)}>
//         {children}
//       </div>
//     );
//   }

//   return (
//     <div className={cn(
//       "row-start-2 row-end-3 z-10",
//       "bg-surface rounded-t-(--sheet-radius) shadow-(--sheet-shadow)",
//       "overflow-y-auto p-6 pt-8",
//       "-mt-6",
//       className
//     )}>
//       {children}
//     </div>
//   );
// }
// //#endregion

// //#region AuthFormContainer
// export function AuthFormContainer({ children, className }: { children: React.ReactNode, className?: string }) {
//   return (
//     <div className={cn("w-full max-w-sm mx-auto my-auto flex flex-col", className)}>
//       {children}
//     </div>
//   );
// }
// //#endregion

// //#region AuthFormHeader
// interface AuthFormHeaderProps {
//   icon: React.ElementType;
//   title: string;
//   subtitle?: string;
// }

// export function AuthFormHeader({ icon: Icon, title, subtitle }: AuthFormHeaderProps) {
//   return (
//     <div className="shrink-0 mb-6">
//       <div className="flex items-center gap-3">
//         <div className="p-2.5 bg-primary-100 rounded-xl">
//           <Icon className="size-6 text-primary-600" />
//         </div>
//         <div>
//           <h1 className="text-xl lg:text-2xl font-bold tracking-tight">
//             {title}
//           </h1>
//           {subtitle && (
//             <p className="text-sm text-secondary mt-0.5">
//               {subtitle}
//             </p>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
// //#endregion


// //#region AuthBackgroundPattern
// function AuthBackgroundPattern() {
//   return (
//     <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
//       <HeartPulse className="absolute size-14 top-[15%] left-[10%] rotate-12" />
//       <Stethoscope className="absolute size-16 top-[25%] left-[70%] -rotate-12" />
//       <Pill className="absolute size-12 top-[60%] left-[15%] -rotate-6" />
//       <Activity className="absolute size-16 top-[75%] left-[75%] rotate-6" />
//     </div>
//   );
// }
// //#endregion

// //#region Hero Content (Shared)
// interface HeroContentProps {
//   mainIcon: React.ElementType;
//   title: string;
//   subtitle: string;
// }

// function HeroContent({ mainIcon: MainIcon, title, subtitle }: HeroContentProps) {
//   return (
//     <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center p-8 overflow-y-auto scrollbar-transparent">
//       {/* Main Icon */}
//       <div className="relative mb-6">
//         {/* Glow effect */}
//         <div className="absolute inset-0 bg-white/20 rounded-full blur-xl scale-150 animate-pulse" />
//         <div className="relative p-5 bg-white/15 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg">
//           <MainIcon className="size-10 xl:size-12 text-on-primary" />
//         </div>
//       </div>

//       {/* Main content */}
//       <div>
//         <h1 className="text-2xl xl:text-4xl font-bold text-on-primary leading-tight mb-4 whitespace-pre-line">
//           {title}
//         </h1>
//         <p className="text-sm xl:text-base text-on-primary-secondary max-w-sm mx-auto leading-relaxed">
//           {subtitle}
//         </p>
//       </div>
//     </div>
//   );
// }
// //#endregion

// //#region Login Hero Sections
// export function PatientLoginHero() {
//   const { t } = useTranslation(authNamespace);
//   const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });

//   if (!isDesktop) {
//     // Mobile: Simple hero
//     return (
//       <div className="relative bg-gradient-to-br from-primary-700 to-primary-900 text-on-primary row-start-1 row-end-2 pb-6 shrink-0">
//         <AuthBackgroundPattern />
//         <div className="relative z-10 flex items-center justify-center py-6 px-6">
//           <Link to={siteHomeRoute}>
//             <BrandLogoImage className="h-12 w-auto" inverted />
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col w-[40%] xl:w-[35%] h-full relative bg-gradient-to-br from-primary-700 to-primary-900 text-on-primary">
//       <AuthBackgroundPattern />

//       {/* Decorative blurs */}
//       <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
//       <div className="absolute bottom-20 left-10 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

//       {/* Logo */}
//       <div className="relative z-10 p-8 shrink-0">
//         <Link to={siteHomeRoute}>
//           <BrandLogoImage className="h-12 xl:h-14 w-auto" inverted />
//         </Link>
//       </div>

//       <HeroContent
//         mainIcon={Heart}
//         title={t("patientLogin.hero.title")}
//         subtitle={t("patientLogin.hero.subtitle")}
//       />
//     </div>
//   );
// }

// export function StaffLoginHero() {
//   const { t } = useTranslation(authNamespace);
//   const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });

//   if (!isDesktop) {
//     // Mobile: Simple hero
//     return (
//       <div className="relative bg-gradient-to-br from-primary-700 to-primary-900 text-on-primary row-start-1 row-end-2 pb-6 shrink-0">
//         <AuthBackgroundPattern />
//         <div className="relative z-10 flex items-center justify-center py-6 px-6">
//           <Link to={siteHomeRoute}>
//             <BrandLogoImage className="h-12 w-auto" inverted />
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col w-[40%] xl:w-[35%] h-full relative bg-gradient-to-br from-primary-700 to-primary-900 text-on-primary">
//       <AuthBackgroundPattern />

//       {/* Decorative blurs */}
//       <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
//       <div className="absolute bottom-20 left-10 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

//       {/* Logo */}
//       <div className="relative z-10 p-8 shrink-0">
//         <Link to={siteHomeRoute}>
//           <BrandLogoImage className="h-12 xl:h-14 w-auto" inverted />
//         </Link>
//       </div>

//       <HeroContent
//         mainIcon={BriefcaseMedical}
//         title={t("staffLogin.hero.title")}
//         subtitle={t("staffLogin.hero.subtitle")}
//       />
//     </div>
//   );
// }
// //#endregion

// //#region Account Setup Hero
// export type AccountSetupStepType = 
//   | 'consent'
//   | 'passwordChange'
//   | 'phoneVerification'
//   | 'emailVerification'
//   | 'staffProfileSetup'
//   | 'doctorProfileSetup'
//   | 'setupCompleted';

// const STEP_ICONS: Record<AccountSetupStepType, React.ElementType> = {
//   consent: FileCheck,
//   passwordChange: KeyRound,
//   phoneVerification: Smartphone,
//   emailVerification: Mail,
//   staffProfileSetup: UserCircle,
//   doctorProfileSetup: BriefcaseMedical,
//   setupCompleted: CircleCheckBig,
// };

// interface AccountSetupHeroProps {
//   step: AccountSetupStepType;
// }

// export function AccountSetupHero({ step }: AccountSetupHeroProps) {
//   const { t } = useTranslation(authNamespace);
//   const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_LG });

//   const icon = STEP_ICONS[step];
//   const title = t(`onboarding.hero.${step}.title`);
//   const subtitle = t(`onboarding.hero.${step}.subtitle`);

//   if (!isDesktop) {
//     // Mobile: Simple hero
//     return (
//       <div className="relative bg-gradient-to-br from-primary-700 to-primary-900 text-on-primary row-start-1 row-end-2 pb-6 shrink-0">
//         <AuthBackgroundPattern />
//         <div className="relative z-10 flex items-center justify-center py-6 px-6">
//           <Link to={siteHomeRoute}>
//             <BrandLogoImage className="h-12 w-auto" inverted />
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col w-[40%] xl:w-[35%] h-full relative bg-gradient-to-br from-primary-700 to-primary-900 text-on-primary">
//       <AuthBackgroundPattern />

//       {/* Decorative blurs */}
//       <div className="absolute top-20 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
//       <div className="absolute bottom-20 left-10 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

//       {/* Logo */}
//       <div className="relative z-10 p-8 shrink-0">
//         <Link to={siteHomeRoute}>
//           <BrandLogoImage className="h-12 xl:h-14 w-auto" inverted />
//         </Link>
//       </div>

//       <HeroContent
//         mainIcon={icon}
//         title={title}
//         subtitle={subtitle}
//       />
//     </div>
//   );
// }
// //#endregion


// //#region AuthDefaultPage
// export function AuthDefaultPage({ children, mainContainerClassName }: { children: React.ReactNode, mainContainerClassName?: string }) {
//   return (
//     <AuthPageContainer>
//       <AuthPageHero />
//       <AuthMainContainer className={mainContainerClassName}>
//         {children}
//       </AuthMainContainer>
//     </AuthPageContainer>
//   );
// }


// export function AuthDefaultCenteredPage({ children }: { children: React.ReactNode, }) {
//   return (
//     <AuthPageContainer>
//       <AuthPageHero />
//       <AuthMainContainer className="flex flex-col">
//         <div className="my-auto">
//           {children}
//         </div>
//       </AuthMainContainer>
//     </AuthPageContainer>
//   );
// }
// //#endregion

// //#region AuthLegalFooter
// export function AuthLegalFooter() {
//   const { t } = useTranslation(authNamespace);
//   const currentYear = new Date().getFullYear();

//   return (
//     <div className="mt-8 text-center shrink-0 space-y-2">
//       <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs">
//         <a
//           href={facilityConfig.legalLinks.termsOfService}
//           target="_blank"
//           rel="noopener noreferrer"
//           className="text-secondary hover:text-primary transition-colors"
//         >
//           {t("legal.tac")}
//         </a>
//         <span className="text-neutral-300">•</span>
//         <a
//           href={facilityConfig.legalLinks.privacyPolicy}
//           target="_blank"
//           rel="noopener noreferrer"
//           className="text-secondary hover:text-primary transition-colors"
//         >
//           {t("legal.privacy")}
//         </a>
//         <span className="text-neutral-300">•</span>
//         <a
//           href={facilityConfig.legalLinks.refundPolicy}
//           target="_blank"
//           rel="noopener noreferrer"
//           className="text-secondary hover:text-primary transition-colors"
//         >
//           {t("legal.refund")}
//         </a>
//       </div>
//       <p className="text-xs text-muted">
//         {t("footer.copyright", { year: currentYear, brandName: facilityConfig.brandName })}
//       </p>
//     </div>
//   );
// }
// //#endregion


// //#region AuthPageLoader
// export function AuthPageLoader() {
//   return (
//     <Center>
//       <Spinner />
//     </Center>
//   );
// }
// //#endregion

// //#region AuthPageError
// export function AuthPageError({ appError, onRetry }: { appError: AppError; onRetry: () => void }) {
//   const { t } = useTranslation(baseNamespace);
//   return (
//     <Center>
//       <Empty>
//         <EmptyMedia variant="icon" className="text-destructive bg-destructive/10">
//           <CircleAlert />
//         </EmptyMedia>
//         <EmptyHeader>
//           <EmptyTitle>{appError.message}</EmptyTitle>
//           <EmptyDescription>{appError.description}</EmptyDescription>
//         </EmptyHeader>
//         <EmptyContent>
//           <Button variant="default" onClick={onRetry}>{t("actions.retry")}</Button>
//         </EmptyContent>
//       </Empty>
//     </Center>
//   );
// }
// //#endregion