import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { getSiteHomePath } from "@/features/shared/utils/site-nav-utils";
import { Link } from "react-router";

function AppBar() {
  return (
    <div className="bg-surface/50 top-0 sticky h-12 backdrop-blur-2xl shadow-sm border-b border-default px-4 sm:px-6 py-2">
      <div className="mx-auto container">
        <Link to={getSiteHomePath()}>
          <BrandLogo textClassName="text-xl lg:text-2xl" />
        </Link>
      </div>
    </div>
  );
}

export function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    // <div className="max-w-[460px] mx-auto py-5 lg:py-8 px-4" >
    <div className="max-w-[460px] mx-auto py-5 lg:py-8 px-4 h-[80vh] overflow-y-auto">
      <div className="bg-surface shadow-lg border border-default rounded-lg">
        {children}
      </div>
    </div>
  );
}

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <AppBar />
      {children}
    </div>
  );
}
