import { facilityConfig } from "@/core/config/facility-config";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { Link } from "react-router";

interface LegalFooterProps {
    className?: string;
}

export function LegalFooter({ className }: LegalFooterProps) {
    const currentYear = new Date().getFullYear();

    return (
        <div className={className}>
            <div className="text-center space-y-3">
                {/* #region Legal Links */}
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm mt-4">
                    <a
                        href={facilityConfig.legalLinks.termsOfService}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-secondary hover:text-primary transition-colors"
                    >
                        Terms of Service
                    </a>
                    <span className="text-neutral-300">•</span>
                    <a
                        href={facilityConfig.legalLinks.privacyPolicy}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-secondary hover:text-primary transition-colors"
                    >
                        Privacy Policy
                    </a>
                    <span className="text-neutral-300">•</span>
                    <a
                        href={facilityConfig.legalLinks.refundPolicy}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-secondary hover:text-primary transition-colors"
                    >
                        Refund Policy
                    </a>
                </div>
                {/* #endregion */}

                {/* #region Copyright */}
                <p className="text-sm text-muted">
                    © {currentYear}{" "}
                    <Link
                        to={siteHomeRoute}
                        className="font-semibold text-secondary hover:text-primary transition-colors"
                    >
                        {facilityConfig.brandName}
                    </Link>
                    . All rights reserved.
                </p>
                {/* #endregion */}

                {/* #region Developer Branding */}
                <p className="text-sm text-muted">
                    Designed & Developed by{" "}
                    <a
                        href={facilityConfig.developerBrandingURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-secondary hover:text-primary transition-colors"
                    >
                        {facilityConfig.developerBrandingName}
                    </a>
                </p>
                {/* #endregion */}
            </div>
        </div>
    );
}
