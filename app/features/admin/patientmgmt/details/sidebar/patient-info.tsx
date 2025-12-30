/**
 * Patient Info Component
 * Displays patient profile header with contact info, address, and occupation
 */

import { formatPhone } from "@/core/utils/phone-fmt";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Mail, Phone, MessageCircle, MapPin, Briefcase, Info } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { usePatientDetailsStore } from "../context";
import { CollapsibleSection, InfoRow } from "./components";


// ============================================
// PATIENT PROFILE HEADER
// ============================================

export function PatientInfo() {
    return (
        <Observer>
            {() => {
                const store = usePatientDetailsStore();
                const patient = store.patientDetails;

                if (!patient) return null;

                return (
                    <div className="patient-sidebar__section">
                        <ProfileHeader patient={patient} />
                    </div>
                );
            }}
        </Observer>
    );
}


// ============================================
// PROFILE HEADER - Using Avatar component
// ============================================

function ProfileHeader({ patient }: { patient: any }) {
    // Format display ID with hash prefix
    const displayId = patient.hospitalNo ? `#${patient.hospitalNo}` : 'N/A';
    
    return (
        <div className="flex gap-[var(--ps-info-gap)]">
            {/* Avatar - Using standard Avatar component */}
            <Avatar
                id={patient.patientId}
                name={patient.name}
                imageUrl={patient.profilePictureUrl ? serverFileUrl(patient.profilePictureUrl) : null}
                sizeClass="size-[var(--ps-avatar-size)]"
                textSizeClass="text-base"
                className="shrink-0 rounded-none"
            />

            {/* Patient Details */}
            <div className="flex-1 min-w-0">
                <h2 
                    className="text-[color:var(--color-gray-900)] uppercase truncate"
                    style={{
                        fontSize: 'var(--ps-name-size)',
                        fontWeight: 'var(--ps-name-weight)'
                    }}
                >
                    {patient.name}
                </h2>
                
                {/* Hospital Number with # prefix */}
                <div 
                    className="mt-1 inline-block px-1.5 py-0.5 bg-[var(--color-primary-50)] text-[color:var(--color-primary-700)] tracking-wide font-mono"
                    style={{
                        fontSize: 'var(--ps-hospital-no-size)',
                        fontWeight: 600
                    }}
                >
                    {displayId}
                </div>
                
                {/* Age & Blood Group - Below ID */}
                <div 
                    className="mt-1.5 text-[color:var(--color-gray-700)] border border-[var(--color-gray-200)] px-2 py-1 flex items-center gap-1.5 uppercase bg-[var(--color-gray-50)] w-fit"
                    style={{
                        fontSize: 'var(--ps-info-size)',
                        fontWeight: 600
                    }}
                >
                    <span>{patient.age} Years</span>
                    <span className="text-[color:var(--color-gray-300)]">|</span>
                    <span className="text-[color:var(--color-error-600)] font-bold">
                        {patient.bloodGroup?.label || '?'}{patient.bloodRhFactor?.label || ''}
                    </span>
                </div>
            </div>
        </div>
    );
}


// ============================================
// MORE DETAILS SECTION - Contact, Address, Occupation
// ============================================

export function ContactInfoSection() {
    return (
        <Observer>
            {() => {
                const store = usePatientDetailsStore();
                const patient = store.patientDetails;

                if (!patient) return null;

                const hasPhone = !!patient.phone;
                const hasEmail = !!patient.email;
                const hasWhatsApp = !!patient.whatsappNo;
                const hasOccupation = !!patient.occupation;
                const hasAddress = !!patient.addressLine1;

                // Format address
                const addressParts = [
                    patient.addressLine1,
                    patient.addressLine2,
                    patient.city,
                    patient.state,
                    patient.pincode
                ].filter(Boolean);
                const fullAddress = addressParts.join(', ');

                return (
                    <CollapsibleSection 
                        title="More Details" 
                        icon={Info} 
                        defaultOpen={false}
                        variant="neutral"
                    >
                        <div className="space-y-2">
                            {hasPhone && (
                                <InfoRow icon={Phone}>
                                    {formatPhone(patient.phone)}
                                </InfoRow>
                            )}
                            {hasWhatsApp && patient.whatsappNo !== patient.phone && (
                                <InfoRow icon={MessageCircle}>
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
                    </CollapsibleSection>
                );
            }}
        </Observer>
    );
}
