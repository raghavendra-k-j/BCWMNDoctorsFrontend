// import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
// import { getSiteHomePath } from "@/features/shared/utils/site-nav-utils";
// import { cn } from "@/ui/utils/cn";
// import { Link } from "react-router";

// function AppBar() {
//   return (
//     <div className="bg-white/90 top-0 sticky h-16 backdrop-blur-lg shadow-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 z-50">
//       <div className="mx-auto container flex items-center">
//         <Link to={getSiteHomePath()}>
//           <BrandLogo textClassName="text-xl lg:text-2xl" />
//         </Link>
//       </div>
//     </div>
//   );
// }

// function AuthFooter() {
//   return (
//     <div className="py-6 px-4 text-center bg-white border-t border-slate-200">
//       <p className="text-sm text-slate-600 font-medium mb-3">
//         © 2025 WMN Doctors. All rights reserved.
//       </p>
//       <div className="flex items-center justify-center gap-6">
//         <Link 
//           to="/terms" 
//           className="text-sm text-slate-600 hover:text-indigo-600 transition-colors font-medium"
//         >
//           Terms & Conditions
//         </Link>
//         <span className="text-slate-300">|</span>
//         <Link 
//           to="/privacy" 
//           className="text-sm text-slate-600 hover:text-indigo-600 transition-colors font-medium"
//         >
//           Privacy Policy
//         </Link>
//       </div>
//     </div>
//   );
// }

// export function AuthCardHeader({ title, description }: { title?: React.ReactNode; description?: React.ReactNode; }) {
//   return (
//     <div className="mb-8">
//       {title ? <h1 className="text-3xl font-bold tracking-tight text-indigo-700 mb-2">{title}</h1> : null}
//       {description ? <p className="text-base text-slate-600">{description}</p> : null}
//     </div>
//   );
// }

// export function AuthCard({ children, className }: { children: React.ReactNode; className?: string; }) {
//   return (
//     <div className="w-full max-w-md mx-auto px-6">
//       <div className={cn("bg-white shadow-xl border border-slate-200 rounded-2xl p-8", className)}>
//         {children}
//       </div>
//     </div>
//   );
// }

// function LeftPanel() {
//   return (
//     <div 
//       className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12"
//       style={{ 
//         background: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 50%, #c4b5fd 100%)'
//       }}
//     >
//       <div className="absolute inset-0 opacity-20">
//         <svg className="w-full h-full" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
//           <circle cx="100" cy="100" r="80" fill="white" opacity="0.3"/>
//           <circle cx="500" cy="150" r="60" fill="white" opacity="0.3"/>
//           <circle cx="300" cy="400" r="100" fill="white" opacity="0.4"/>
//           <circle cx="450" cy="500" r="70" fill="white" opacity="0.3"/>
//         </svg>
//       </div>
      
//       <div className="relative z-10 flex flex-col items-center max-w-lg">
//         <div className="mb-8 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/30">
//           <img 
//             src="https://plus.unsplash.com/premium_photo-1681967058815-b3853bd74eab?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTd8fGRvY3RvcnxlbnwwfHwwfHx8MA%3D%3D"
//             alt="Medical Professional"
//             className="w-80 h-80 object-cover"
//           />
//         </div>
//         <div className="text-center text-white">
//           <h2 className="text-3xl font-bold mb-4">Welcome to WMN Doctors</h2>
//           <p className="text-lg text-white/90 leading-relaxed">
//             Secure and efficient healthcare management system for staff and administrators.
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// export function AuthLayout({ children }: { children: React.ReactNode; }) {
//   return (
//     <div className="min-h-screen flex flex-col bg-slate-50">
//       <AppBar />
//       <div className="flex-1 flex">
//         <LeftPanel />
//         <div className="w-full lg:w-1/2 flex flex-col" style={{ background: 'linear-gradient(180deg, #f8f9fa 0%, #e8f0fe 100%)' }}>
//           <div className="flex-1 flex items-center justify-center py-12">
//             {children}
//           </div>
//         </div>
//       </div>
//       <AuthFooter />
//     </div>
//   );
// }
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { getSiteHomePath } from "@/features/shared/utils/site-nav-utils";
import { cn } from "@/ui/utils/cn";
import { Link } from "react-router";

function AppBar() {
  return (
    <div className="bg-white/90 top-0 sticky h-16 backdrop-blur-lg shadow-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 z-50">
      <div className="mx-auto container flex items-center">
        <Link to={getSiteHomePath()}>
          <BrandLogo textClassName="text-xl lg:text-2xl" />
        </Link>
      </div>
    </div>
  );
}

function AuthFooter() {
  return (
    <div className="py-6 px-4 text-center bg-white border-t border-slate-200">
      <p className="text-sm text-slate-600 font-medium mb-3">
        © 2025 WMN Doctors. All rights reserved.
      </p>
      <div className="flex items-center justify-center gap-6">
        <Link 
          to="/terms" 
          className="text-sm text-slate-600 hover:text-indigo-600 transition-colors font-medium"
        >
          Terms & Conditions
        </Link>
        <span className="text-slate-300">|</span>
        <Link 
          to="/privacy" 
          className="text-sm text-slate-600 hover:text-indigo-600 transition-colors font-medium"
        >
          Privacy Policy
        </Link>
      </div>
    </div>
  );
}

export function AuthCardHeader({ title, description }: { title?: React.ReactNode; description?: React.ReactNode; }) {
  return (
    <div className="mb-8">
      {title ? <h1 className="text-3xl font-bold tracking-tight text-indigo-700 mb-2">{title}</h1> : null}
      {description ? <p className="text-base text-slate-600">{description}</p> : null}
    </div>
  );
}

export function AuthCard({ children, className }: { children: React.ReactNode; className?: string; }) {
  return (
    // <div className="w-full mx-auto px-4 max-w-[580px] ">
    <div className="w-full mx-auto px-4 max-w-[580px] ">

      <div className={cn("bg-white shadow-xl border border-slate-200 rounded-2xl p-8  h-[600px]", className)}>
        {children}
      </div>
    </div>
  );
}

function LeftPanel() {
  return (
    <div 
      className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12"
      style={{ 
        background: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 50%, #c4b5fd 100%)'
      }}
    >
      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="100" r="80" fill="white" opacity="0.3"/>
          <circle cx="500" cy="150" r="60" fill="white" opacity="0.3"/>
          <circle cx="300" cy="400" r="100" fill="white" opacity="0.4"/>
          <circle cx="450" cy="500" r="70" fill="white" opacity="0.3"/>
        </svg>
      </div>
      
      <div className="relative z-10 flex flex-col items-center max-w-lg">
        <div className="mb-8 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/30">
          <img 
            src="https://plus.unsplash.com/premium_photo-1681967058815-b3853bd74eab?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTd8fGRvY3RvcnxlbnwwfHwwfHx8MA%3D%3D"
            alt="Medical Professional"
            className="w-80 h-80 object-cover"
          />
        </div>
        <div className="text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Welcome to WMN Doctors</h2>
          <p className="text-lg text-white/90 leading-relaxed">
            Secure and efficient healthcare management system for staff and administrators.
          </p>
        </div>
      </div>
    </div>
  );
}

export function AuthLayout({ children }: { children: React.ReactNode; }) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 50%, #c4b5fd 100%)' }}>
      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="100" r="80" fill="white" opacity="0.3"/>
          <circle cx="1100" cy="150" r="60" fill="white" opacity="0.3"/>
          <circle cx="200" cy="600" r="100" fill="white" opacity="0.4"/>
          <circle cx="1000" cy="700" r="70" fill="white" opacity="0.3"/>
          <circle cx="600" cy="200" r="120" fill="white" opacity="0.25"/>
          <circle cx="900" cy="450" r="90" fill="white" opacity="0.3"/>
        </svg>
      </div>
      <AppBar />
      <div className="flex-1 flex items-center justify-center py-12 relative z-10">
        {children}
      </div>
      <AuthFooter />
    </div>
  );
}