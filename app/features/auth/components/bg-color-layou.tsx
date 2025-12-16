import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { getSiteHomePath } from "@/features/shared/utils/site-nav-utils";
import { cn } from "@/ui/utils/cn";
import { Link } from "react-router";

function AppBar() {
  return (
    <div className="bg-white/80 top-0 sticky h-14 backdrop-blur-lg shadow-sm border-b border-slate-200 px-4 sm:px-6 py-3">
      <div className="mx-auto container">
        <Link to={getSiteHomePath()}>
          <BrandLogo textClassName="text-xl lg:text-2xl" />
        </Link>
      </div>
    </div>
  );
}

function AuthFooter() {
  return (
    <div className="py-8 px-4 text-center border-t border-slate-200" style={{ backgroundColor: '#f8fcff' }}>
      <p className="text-sm text-slate-600 font-medium mb-3">
        © 2025 WMN Doctors. All rights reserved.
      </p>
      <div className="flex items-center justify-center gap-6">
        <Link 
          to="/terms" 
          className="text-sm text-slate-600 hover:text-cyan-600 transition-colors font-medium"
        >
          Terms & Conditions
        </Link>
        <span className="text-slate-300">|</span>
        <Link 
          to="/privacy" 
          className="text-sm text-slate-600 hover:text-cyan-600 transition-colors font-medium"
        >
          Privacy Policy
        </Link>
      </div>
    </div>
  );
}

export function AuthCardHeader({ title, description }: { title?: React.ReactNode; description?: React.ReactNode; }) {
  return (
    <>
      <div className="mb-8 text-start">
        {title ? <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1> : null}
        {description ? <p className="text-base text-slate-600 mt-2">{description}</p> : null}
      </div>
    </>
  );
}

export function AuthCard({ children, className }: { children: React.ReactNode; className?: string; }) {
  return (
    <div className="max-w-[480px] w-full mx-auto py-6 lg:py-10 px-4">
      <div className={cn("bg-white shadow-xl border border-slate-200 rounded-2xl p-8 min-h-[420px]", className)}>
        {children}
      </div>
    </div>
  );
}

export function AuthLayout({ children }: { children: React.ReactNode; }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, #e8f4f8 0%, #f0ebff 40%, #e8f0ff 70%, #e0f2fe 100%)' }}>
      <AppBar />
      <div className="flex-1 flex items-center justify-center py-8">
        {children}
      </div>
      <AuthFooter />
    </div>
  );
}