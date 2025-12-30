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
    const bloodGroup = `${patient.bloodGroup?.label || '?'}${patient.bloodRhFactor?.label || ''}`;
    
    return (
        <div className="ps-profile">
            {/* Avatar - Using standard Avatar component */}
            <Avatar
                id={patient.patientId}
                name={patient.name}
                imageUrl={patient.profilePictureUrl ? serverFileUrl(patient.profilePictureUrl) : null}
                sizeClass="size-[var(--ps-avatar-size)]"
                textSizeClass="text-[length:var(--ps-profile-avatar-text-size)]"
                className="shrink-0 rounded-none"
            />

            {/* Patient Details */}
            <div className="ps-profile__details">
                <h2 className="ps-profile__name">
                    {patient.name}
                </h2>
                
                {/* Inline Meta: Hospital ID, Age, Blood Group */}
                <div className="ps-profile__meta">
                    <span className="ps-profile__hospital-no">{displayId}</span>
                    <span className="ps-profile__meta-item">{patient.age}Y</span>
                    <span className="ps-profile__blood-group">{bloodGroup}</span>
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
                        <div className="ps-contact-info">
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
