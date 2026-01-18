/**
 * Patient Info Component
 * Displays patient profile header with contact info, address, and occupation.
 */

import { formatPhone } from "@/core/utils/phone-fmt";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { patientManagementNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Briefcase, ChevronDown, Droplet, Info, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { Observer } from "mobx-react-lite";
import type { ReactNode } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { usePatientDetailsStore } from "../context";


// #region PatientInfo

/**
 * Renders the patient profile header section within the sidebar.
 */
export function PatientInfo() {
    const store = usePatientDetailsStore();
    const { t } = useTranslation(patientManagementNamespace);
    return (
        <Observer>
            {() => {
                const patient = store.patientDetails;
                const formattedPatientId = formatHashedId(patient.patientId);
                const hasBloodGroup = patient.bloodGroup?.label && patient.bloodRhFactor?.label;
                const bloodGroup = hasBloodGroup ? `${patient.bloodGroup?.label}${patient.bloodRhFactor?.label}` : null;
                return (
                    <div className="p-3">
                        <div className="flex gap-2.5">

                            <Avatar
                                id={patient.patientId}
                                name={patient.name}
                                imageUrl={serverFileUrlSafe(patient.profilePictureUrl)}
                                sizeClass="size-16"
                                textSizeClass="text-2xl"
                            />

                            <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="text-base font-semibold truncate">
                                    {patient.name}
                                </div>
                                <div className="space-y-0.5">
                                    <div className="text-xs font-semibold tracking-wide text-primary">
                                        {formattedPatientId}
                                    </div>
                                    <div className="flex items-center flex-wrap gap-2">
                                        <div className="text-xs font-semibold text-secondary uppercase">
                                            {patient.age}{t('patientInfoSidebar.ageSuffix')}
                                        </div>
                                        {bloodGroup && (
                                            <div className="flex items-center gap-0.5 text-xs font-semibold text-secondary uppercase">
                                                <Droplet className="size-3 text-red-500 fill-current" />
                                                <span>{bloodGroup}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

// #endregion


// #region PatientContactInfo

/**
 * Collapsible section displaying the patient's contact details, occupation, and address.
 */
export function PatientContactInfo() {
    const store = usePatientDetailsStore();
    const { t } = useTranslation(patientManagementNamespace);
    return (
        <Observer>
            {() => {
                const patient = store.patientDetails;
                const hasPhone = !!patient.phone;
                const hasEmail = !!patient.email;
                const hasWhatsApp = !!patient.whatsappNo;
                const hasOccupation = !!patient.occupation;
                const hasAddress = !!patient.addressLine1;

                const addressParts = [
                    patient.addressLine1,
                    patient.addressLine2,
                    patient.city,
                    patient.state,
                    patient.pincode
                ].filter(Boolean);
                const fullAddress = addressParts.join(', ');

                return (
                    <details className="group">
                        <summary className="flex px-3 py-2 items-center gap-2 cursor-pointer select-none text-xs font-medium hover:text-strong transition-colors list-none [&::-webkit-details-marker]:hidden">
                            <Info className="size-3.5 text-secondary" />
                            <span>{t('patientInfoSidebar.moreDetails')}</span>
                            <ChevronDown className="size-3.5 ml-auto transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="px-3 py-2 space-y-3 border-t border-secondary">
                            {hasPhone && (
                                <InfoRow icon={Phone}>
                                    {formatPhone(patient.phone)}
                                </InfoRow>
                            )}
                            {hasWhatsApp && patient.whatsappNo !== patient.phone && (
                                <InfoRow icon={FaWhatsapp}>
                                    {formatPhone(patient.whatsappNo!)}
                                </InfoRow>
                            )}
                            {hasEmail && (
                                <InfoRow icon={Mail}>
                                    {patient.email}
                                </InfoRow>
                            )}
                            {hasOccupation && (
                                <InfoRow icon={Briefcase}>
                                    {patient.occupation}
                                </InfoRow>
                            )}
                            {hasAddress && (
                                <InfoRow icon={MapPin}>
                                    {fullAddress}
                                </InfoRow>
                            )}
                        </div>
                    </details>
                );
            }}
        </Observer>
    );
}

// #endregion


// #region InfoRow

interface InfoRowProps {
    icon: LucideIcon | React.ComponentType<{ className?: string }>;
    children: ReactNode;
    className?: string;
}

/**
 * A row displaying an icon alongside text content.
 */
function InfoRow({ icon: Icon, children, className }: InfoRowProps) {
    return (
        <div className={cn(
            "flex items-start gap-2.5  text-secondary",
            className
        )}>
            <Icon className="shrink-0 mt-0.5 size-3.5 text-tertiary" />
            <span className="font-medium tracking-tight break-words text-xs">
                {children}
            </span>
        </div>
    );
}

// #endregion
