import { facilityConfig } from "@/core/config/facility-config";
import {
    COOKIE_CONSENT_ACCEPTED,
    KEY_COOKIE_CONSENT
} from "@/domain/common/const/consent-const";
import { Button } from "@/ui/components/button";
import { Cookie } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

export function CookieConsent() {
    const [isVisible, setIsVisible] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    const { t } = useTranslation('site');

    useEffect(() => {
        // Check if user has already acknowledged the cookie notice
        const consent = localStorage.getItem(KEY_COOKIE_CONSENT);
        if (!consent) {
            setIsVisible(true);
        }
    }, []);

    const handleAcknowledge = () => {
        localStorage.setItem(KEY_COOKIE_CONSENT, COOKIE_CONSENT_ACCEPTED);
        setIsVisible(false);
    };

    // If consent mode is "none" or user has acknowledged, don't show anything
    if (facilityConfig.cookieConsentMode === "none" || !isVisible) return null;

    return (
        <div className="fixed bottom-4 left-4 right-4 md:left-1/2 md:right-auto md:transform md:-translate-x-1/2 md:max-w-3xl z-50">
            <div className="bg-linear-to-r from-white to-primary-50/30 backdrop-blur-lg border border-primary-100 shadow-2xl rounded-xl overflow-hidden">
                <div className="px-4 py-3 md:px-5 md:py-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="shrink-0 mt-0.5">
                                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-linear-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-sm">
                                    <Cookie className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-xs sm:text-sm font-semibold text-strong mb-1 sm:mb-1.5">
                                    {t('cookie_consent_title')}
                                </h3>
                                <p className="text-xs text-secondary leading-relaxed">
                                    {t('cookie_consent_description')}
                                </p>
                                
                                {showDetails && (
                                    <div className="mt-3 pt-3 border-t border-primary-100">
                                        <p className="text-xs text-secondary leading-relaxed mb-2">
                                            {t('cookie_consent_footer_text')}
                                        </p>
                                        <div className="flex flex-wrap gap-2 text-xs">
                                            <Link
                                                to={facilityConfig.legalLinks.privacyPolicy}
                                                className="text-primary hover:text-primary-700 underline font-medium"
                                            >
                                                {t('cookie_consent_privacy_link')}
                                            </Link>
                                            <span className="text-neutral-300">•</span>
                                            <Link
                                                to={facilityConfig.legalLinks.termsOfService}
                                                className="text-primary hover:text-primary-700 underline font-medium"
                                            >
                                                {t('cookie_consent_terms_link')}
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-2 shrink-0 sm:self-start">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowDetails(!showDetails)}
                                className="text-xs whitespace-nowrap flex-1 sm:flex-initial"
                            >
                                {showDetails ? 'Less' : 'More'}
                            </Button>
                            <Button
                                variant="default"
                                size="sm"
                                onClick={handleAcknowledge}
                                className="whitespace-nowrap flex-1 sm:flex-initial"
                            >
                                {t('cookie_consent_acknowledge')}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}