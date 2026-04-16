import type { ConsultationRecord } from "./model";
import { getPrintLogoHTML } from "@/features/shared/utils/print-branding";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { ObstetricSummaryResponse } from "@/features/common/obs-history/api/model/obs-summary-response";
import { formatDateShort, formatTimeFromString } from "@/core/utils/date-fmt";

// Define a minimal PatientDetails interface if not importing from Gynac to avoid circular deps or tight coupling
// or import it if appropriate. Here we mirror the structure expected.
export interface PatientDetails {
    patientId: string;
    name?: string | null;
    age?: number | null;
    ageInYears?: number | null;
    dob?: string | null;
    bloodGroup?: string | null;
    bloodRhFactor?: string | null;
    place?: string | null;
    mobile?: string | null;
    phone?: string | null;
    salutation?: string | null;
    drugAllergies?: string[] | null;
}


export function generateConsultationPrintHTML(
    visits: ConsultationRecord[],
    patientDetails: PatientDetails | null,
    obsSummary: ObstetricSummaryResponse | null,
    printDateTime: string,
    printDateFull: string,
    currentUserFullName: string,
    logoUrl?: string,
    isMobile: boolean = false
) {
    if (!visits || visits.length === 0) {
        return null;
    }
    const HOSPITAL_NAME = "WMN HEALTHCARE";
    const HOSPITAL_ADDRESS = "Bangalore, Karnataka";

    const formatDateDisplay = (dateString: string | null | undefined): string => {
        if (!dateString) return '-';
        return formatDateShort(new Date(dateString));
    };

    const formatTiming = (timing: string | null | undefined): string => {
        if (!timing) return '-';
        return timing.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };

    // Format patient details
    const patientName = `${patientDetails?.salutation || ''} ${patientDetails?.name || '-'}`.trim();
    const displayAge = patientDetails?.ageInYears ?? patientDetails?.age;
    const age = displayAge ? `${displayAge}y` : '';
    const gender = "Female";
    const patientInfo = `${age} / ${gender}`.trim();


    // Format Obs Summary for Header
    let obsSummaryString = '';
    if (obsSummary) {
        const parts = [];
        if (obsSummary.gravida !== null) parts.push(`G:${obsSummary.gravida}`);
        if (obsSummary.para !== null) parts.push(`P:${obsSummary.para}`);
        if (obsSummary.totalLivingChildren !== null) parts.push(`L:${obsSummary.totalLivingChildren}`);
        if (obsSummary.totalAbortions !== null) parts.push(`A:${obsSummary.totalAbortions}`);
        if (obsSummary.totalMiscarriages !== null) parts.push(`M:${obsSummary.totalMiscarriages}`);
        if (obsSummary.ectopic !== null) parts.push(`E:${obsSummary.ectopic}`);

        if (parts.length > 0) {
            obsSummaryString = parts.join(' ');
        }
    }

    // Format drug allergies
    const drugAllergies = patientDetails?.drugAllergies || [];
    const drugAllergiesString = drugAllergies.length > 0
        ? drugAllergies.map(name => name.replace(/:\s*Yes$/i, '')).join(', ')
        : 'NO';

    const visitsHTML = visits.map((visit, index) => {
        const recordId = `#VISIT-${visit.visitId || '000'}`;
        const seenBy = visit.doctorName || currentUserFullName || '-';


        // Complaints processing
        const complaintsContent = visit.complaints
            ? visit.complaints.split('\n').filter(c => c.trim()).map(c => `<div>${c}</div>`).join('')
            : '<span style="color:#6b7280;font-style:italic;">-</span>';

        // Investigations split
        const labTestsRaw = visit.investigations?.filter(i => i.test).map(i => i.test).join(', ');
        const labTestsContent = labTestsRaw || '<span style="color:#6b7280;font-style:italic;">-</span>';

        const scansRaw = visit.investigations?.filter(i => i.scans).map(i => i.scans).join(', ');
        const scansContent = scansRaw || '<span style="color:#6b7280;font-style:italic;">-</span>';

        return `
        <div class="print-page ${index > 0 ? 'page-break-before' : ''}">
            <!-- Header -->
            <div class="header-section">
                <div class="header-content">
                    <!-- Left: Visit Information -->
                    <div class="visit-info">
                        <div style="font-size:10px;color:black;margin-bottom:4px;max-width:200px;line-height:1.2;">
                            <span style="font-weight:300;">Consulted by:</span> 
                           <span style="font-weight:bold;overflow-wrap:break-word;word-break:break-word;display:inline;">
    ${seenBy}
</span>
                        </div>
                        <div style="font-size:10px;color:black;">
                            <span style="font-weight:300;margin-right:4px;">Date:</span> 
                            <span style="font-weight:bold;">${formatDateDisplay(visit.visitDate)}</span>
                        </div>
                        <div style="font-size:10px;color:black;">
                            <span style="font-weight:300;margin-right:4px;">Time:</span> 
                            <span style="font-weight:bold;">${formatTimeFromString(visit.visitTime)}</span>
                        </div>
                        <div style="font-size:10px;color:black;">
                            <span style="font-weight:300;margin-right:4px;">Category:</span> 
                            <span style="font-weight:bold;">${visit.visitCategory || '-'}</span>
                        </div>
                        <div style="font-size:10px;color:black;">
                            <span style="font-weight:300;margin-right:4px;">Type:</span> 
                            <span style="font-weight:bold;">${visit.visitType || '-'}</span>
                        </div>
                    </div>
                    
                    <!-- Center: Logo & Title -->
                    <div class="center-logo">
                        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding-top:4px;">
                            <div class="logo-wrap">${getPrintLogoHTML(logoUrl)}</div>
                            <h1 style="font-size:16px;font-weight:bold;color:#111827;text-transform:uppercase;letter-spacing:-0.025em;margin-top:6px;text-align:center;white-space:nowrap;">
                                CONSULTATION VISIT SUMMARY
                            </h1>
                        </div>
                    </div>

                    <!-- Right: Patient Information -->
                    <div class="patient-info" style="display:flex;flex-direction:column;align-items:flex-end;">
                        <div style="font-size:9px;font-weight:bold;color:black;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:2px;">
                            PATIENT INFORMATION
                        </div>
                        <div style="font-size:10px;font-weight:bold;color:black;line-height:1.2;max-width:200px;margin:0;overflow-wrap:break-word;word-break:break-word;text-align:right;">
                            ${patientName}
                        </div>
                         <div style="font-size:10px;color:black;margin-top:2px;">
                    <span style="font-weight:bold;">${patientInfo}</span>
                </div>
                        <div style="font-size:10px;color:black;margin-top:2px;text-align:right;">
                            <span style="font-weight:300;margin-right:4px;">WMNID:</span>
                            <span style="font-weight:bold;">${patientDetails?.patientId || '-'}</span>
                        </div>
                        <div style="font-size:10px;color:black;max-width:200px;overflow-wrap:break-word;text-align:right;">
                            <span style="font-weight:300;margin-right:4px;">Phone:</span>
                            <span style="font-weight:bold;">${patientDetails?.phone || patientDetails?.mobile || '-'}</span>
                        </div>
                        
                        <div style="font-size:10px;color:black;margin-top:4px;text-align:right;">
                            <span style="font-weight:300;margin-right:4px;">Obs Score:</span>
                            <span style="font-weight:bold;">${obsSummaryString || '-'}</span>
                        </div>
                        <div style="font-size:10px;color:black;text-align:right;">
                            ${visit.lmp ? `<span><span style="font-weight:300;margin-right:4px;">LMP:</span> <span style="font-weight:bold;">${formatDateDisplay(visit.lmp)}</span></span>` : ''}
                            ${visit.scanEdd ? `<span style="margin-left:8px;"><span style="font-weight:300;margin-right:4px;">EDD:</span> <span style="font-weight:bold;">${formatDateDisplay(visit.scanEdd)}</span></span>` : ''}
                        </div>
                        <div style="font-size:10px;color:black;text-align:right;">
                            <span style="font-weight:300;margin-right:4px;">Status:</span>
                            <span style="font-weight:bold;">${visit.patientStatus || '-'}</span>
                        </div>
                    </div>
                </div>
                <hr style="border-color:#e5e7eb;margin:16px 0;">
            </div>

            <!-- Content -->
            <div class="content-body">
                <!-- Clinical Information -->
                <div class="section mb-4">
                    <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                        Clinical Information
                    </div>
                    <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
                        <table style="width:100%;border-collapse:collapse;">
                            <tr style="border-bottom:1px solid #e5e7eb;">
                                <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;vertical-align:top;">
                                    Presenting Complaints
                                </td>
                                <td style="padding:6px 12px;font-size:12px;color:#111827;vertical-align:top;">
                                    ${complaintsContent}
                                </td>
                            </tr>
                            <tr style="border-bottom:1px solid #e5e7eb;">
                                <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;vertical-align:top;">
                                    Diagnosis
                                </td>
                                <td style="padding:6px 12px;font-size:12px;color:#111827;vertical-align:top;">
                                    ${visit.diagnosis || '<span style="color:#6b7280;font-style:italic;">-</span>'}
                                </td>
                            </tr>
                            <tr>
                                <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;border-right:1px solid #e5e7eb;vertical-align:top;">
                                    Plan of Management
                                </td>
                                <td style="padding:6px 12px;font-size:12px;color:#111827;vertical-align:top;">
                                    ${visit.planOfManagement || '<span style="color:#6b7280;font-style:italic;">-</span>'}
                                </td>
                            </tr>
                        </table>
                    </div>
                </div>

                <!-- Investigations -->
                <div class="section mb-4">
                    <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                        Investigations
                    </div>
                    <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
                        <table style="width:100%;border-collapse:collapse;">
                            <tr style="border-bottom:1px solid #e5e7eb;">
                                <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;vertical-align:top;">
                                    Lab Test/s
                                </td>
                                <td style="padding:6px 12px;font-size:12px;color:#111827;vertical-align:top;">
                                    ${labTestsContent}
                                </td>
                            </tr>
                            <tr>
                                <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;border-right:1px solid #e5e7eb;vertical-align:top;">
                                    Scans/Imaging
                                </td>
                                <td style="padding:6px 12px;font-size:12px;color:#111827;vertical-align:top;">
                                    ${scansContent}
                                </td>
                            </tr>
                        </table>
                    </div>
                </div>

                <!-- Drug Allergies -->
                <div class="section mb-4">
                     <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                        Patient Allergies
                    </div>
                    <div style="border:1px solid #e5e7eb;border-radius:6px;padding:8px 12px;">
                        <span style="font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;margin-right:8px;">Drug Allergies:</span>
                        <span style="font-size:12px;font-weight:bold;color:#111827;">${drugAllergiesString}</span>
                    </div>
                </div>

                <!-- Prescriptions -->
                <div class="section mb-4">
                    <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                        Prescriptions
                    </div>
                    <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
                        <table style="width:100%;border-collapse:collapse;table-layout:auto;">
                            <thead>
                                <tr style="background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;border-right:1px solid #e5e7eb;white-space:nowrap;word-break:keep-all;">Medicine Name</th>
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;border-right:1px solid #e5e7eb;white-space:nowrap;word-break:keep-all;">Dose</th>
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;border-right:1px solid #e5e7eb;white-space:nowrap;word-break:keep-all;">Timing</th>
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;border-right:1px solid #e5e7eb;white-space:nowrap;word-break:keep-all;">Frequency</th>
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;border-right:1px solid #e5e7eb;white-space:nowrap;word-break:keep-all;">Route</th>
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;border-right:1px solid #e5e7eb;white-space:nowrap;word-break:keep-all;">Duration</th>
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;white-space:nowrap;word-break:keep-all;">Instructions</th>
                                </tr>
                            </thead>
                            <tbody style="border-spacing:0;">
                                ${visit.prescriptions && visit.prescriptions.length > 0 ? visit.prescriptions.map(p => `
                                    <tr style="border-bottom:1px solid #e5e7eb;">
                                        <td style="padding:6px 12px;font-size:11px;font-weight:bold;color:#111827;border-right:1px solid #e5e7eb;text-transform:uppercase;word-break:break-word;overflow-wrap:break-word;">
                                            ${p.medName || '-'}
                                        </td>
                                        <td style="padding:6px 12px;font-size:11px;color:#111827;border-right:1px solid #e5e7eb;word-break:break-word;overflow-wrap:break-word;">${p.dose || '-'}</td>
                                        <td style="padding:6px 12px;font-size:11px;color:#111827;border-right:1px solid #e5e7eb;word-break:break-word;overflow-wrap:break-word;">${formatTiming(p.medIntakeTiming)}</td>
                                        <td style="padding:6px 12px;font-size:11px;color:#111827;font-family:monospace;border-right:1px solid #e5e7eb;word-break:break-word;overflow-wrap:break-word;">${p.frequency || '-'}</td>
                                        <td style="padding:6px 12px;font-size:11px;color:#111827;border-right:1px solid #e5e7eb;word-break:break-word;overflow-wrap:break-word;">${p.routeOfAdministration || '-'}</td>
                                        <td style="padding:6px 12px;font-size:11px;color:#111827;border-right:1px solid #e5e7eb;word-break:break-word;overflow-wrap:break-word;">${p.duration || '-'}</td>
                                        <td style="padding:6px 12px;font-size:11px;color:#111827;word-break:break-word;overflow-wrap:break-word;">${p.instructions || '-'}</td>
                                    </tr>
                                `).join('') : `
                                    <tr>
                                        <td colspan="7" style="padding:16px;text-align:center;font-size:12px;color:#6b7280;">No prescriptions recorded for this visit.</td>
                                    </tr>
                                `}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Follow-up -->
                <div class="section mb-6">
                    <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                        Follow-up Plan
                    </div>
                    <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
                        <table style="width:100%;border-collapse:collapse;">
                            <tr style="border-bottom:1px solid #e5e7eb;">
                                <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;">Recommended Date</td>
                                <td style="padding:6px 12px;font-size:12px;color:#111827;font-weight:500;width:25%;border-right:1px solid #e5e7eb;">
                                    ${visit.followUpDate ? formatDateDisplay(visit.followUpDate) : '-'}
                                </td>
                                <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;">Mode</td>
                                <td style="padding:6px 12px;font-size:12px;color:#111827;font-weight:500;width:25%;">
                                   ${formatTiming(visit.followUpMode)}
                                </td>
                            </tr>
                          
                            <tr style="background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">
                                <td colspan="4" style="padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;">Instructions</td>
                            </tr>
                            <tr>
                                <td colspan="4" style="padding:6px 12px;font-size:12px;color:#111827;">
                                    ${visit.followUpInstructions || '-'}
                                </td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>


          <!-- Footer -->
            <div class="footer-section">
                <hr style="border-color:#1f2937;margin:16px 0 16px 0;">
                <div style="display:flex;justify-content:flex-start;align-items:flex-end;">
                    <div style="text-align:left;">
                        <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                            CONSULTANT DETAILS
                        </div>
                        <div style="margin-bottom:4px;display:flex;justify-content:flex-start;">
                            ${visit.doctorSignature ? `<img src="${serverFileUrlSafe(visit.doctorSignature)}" style="height:48px;object-fit:contain;" alt="Dr Signature" />` : ""}
                        </div>
                        <div style="text-align:left;">
                            <div style="font-size:14px;font-weight:bold;color:#111827;border-top:1px solid #d1d5db;padding-top:4px;display:inline-block;min-width:120px;">
                                ${seenBy}
                            </div>
                           <div style="font-size:10px;color:#4b5563;margin-top:2px;">${visit.doctorQualification || '-'}</div>
                            <div style="font-size:10px;color:#4b5563;">Reg. No: ${visit.doctorRegistrationNo || '-'}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;
    }).join('');

    const documentTitle = `Consultation_Visits-${printDateFull}`;

    return `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <title>${documentTitle}</title>
                ${!isMobile ? '<script src="https://unpkg.com/pagedjs/dist/paged.polyfill.js"></script>' : ''}
                <style>
                    /* Print Styles */
                    @page { 
                        margin: 1.5cm !important; 
                        size: A4;
                        @bottom-left { content: element(print-footer-left); }
                        @bottom-center { content: "Page " counter(page) " of " counter(pages); }
                        @bottom-right { content: element(print-footer-right); }
                    }
                    
                    ${isMobile ? `
                    #print-footer-left, .print-footer-right { display: none !important; }
                    ` : ''}
                    
                    * { box-sizing: border-box; }
                    
                    body { 
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                        margin: 0; 
                        padding: ${isMobile ? '0' : '20px'};
                        background-color: #f3f4f6;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        color: #111827;
                        line-height: 1.5;
                    }
                    
                    .print-page {
                        max-width: 800px;
                        margin: ${isMobile ? '0 auto' : '0 auto 40px auto'};
                        background: white;
                        padding: 24px;
                        box-shadow: ${isMobile ? 'none' : '0 4px 6px rgba(0,0,0,0.1)'};
                        page-break-after: always;
                        page-break-inside: auto;
                    }
                    
                    .page-break-before { page-break-before: always; }
                    
                    .header-section { margin-bottom: 0; }
                    .header-content { 
                        position: relative;
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                        margin-bottom: 8px;
                        padding-top: 4px;
                    }
                    
                    .visit-info { width: 30%; }
                    .center-logo {
                        width: 40%;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        text-align: center;
                    }
                    .center-logo .logo-wrap img,
                    .center-logo img,
                    .center-logo svg {
                        max-height: 50px !important;
                        height: 50px !important;
                        width: auto !important;
                    }
                    .patient-info { width: 30%; text-align: right; }
                    
                    .content-body { margin-bottom: 24px; }
                    .section { margin-bottom: 20px; }
                    .mb-4 { margin-bottom: 16px; }
                    .mb-6 { margin-bottom: 24px; }
                    
                    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
                    th, td { text-align: left; vertical-align: top; word-break: break-word; overflow-wrap: anywhere; }
                    
                    /* FOOTER STYLING - Shows on ALL pages via Paged.js or simple CSS */
                    #print-footer-left {
                        position: ${isMobile ? 'static' : 'running(print-footer-left)'};
                        display: ${isMobile ? 'none' : 'block'};
                        font-size: 8px;
                        color: #111827;
                        text-align: left;
                    }
                    
                    .print-footer-right {
                        position: ${isMobile ? 'static' : 'running(print-footer-right)'};
                        display: ${isMobile ? 'none' : 'block'};
                        font-size: 8px;
                        color: #111827;
                        text-align: right;
                    }
                    
                    /* Mobile Print Helper */
                    .mobile-print-button {
                        display: none;
                        position: fixed;
                        bottom: 30px;
                        left: 50%;
                        transform: translateX(-50%);
                        background: #111827;
                        color: #fff;
                        padding: 14px 28px;
                        border-radius: 99px;
                        font-weight: 700;
                        box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3);
                        z-index: 10000;
                        border: 1px solid rgba(255,255,255,0.1);
                        cursor: pointer;
                        font-size: 15px;
                        text-transform: uppercase;
                        letter-spacing: 0.025em;
                        white-space: nowrap;
                    }

                    @media screen {
                        .mobile-print-button { display: ${isMobile ? 'block' : 'none'}; }
                        .print-page { margin-bottom: 40px; }
                        body { background-color: #f3f4f6; }
                    }

                    @media print {
                        .mobile-print-button { display: none !important; }
                        body { 
                            background: white !important; 
                            padding: 0 !important;
                            font-size: 12px;
                        }
                            
                        
                        .print-page { 
                            box-shadow: none !important;
                            margin: 0 !important;
                            padding: 20px !important;
                            page-break-after: always;
                            page-break-inside: auto;
                            display: block !important;
                            visibility: visible !important;
                        }
                        
                        .footer-section {
                            display: block !important;
                            visibility: visible !important;
                            page-break-inside: avoid;
                        }
                        
                        .page-break-before { page-break-before: always; }
                        
                        thead { display: table-header-group; }
                        tbody { display: table-row-group; }
                        
                        tr { page-break-inside: avoid; }
                        table { table-layout: fixed; }
                        th, td { word-break: break-word; overflow-wrap: anywhere; }
                    }
                </style>
            </head>
            <body>
                <button class="mobile-print-button" onclick="window.print()">Print / Save PDF</button>

                <!-- LEFT: Report Generated Timestamp -->
                <div id="print-footer-left">Report Generated: ${printDateTime}</div>
                
                <!-- RIGHT: Hospital Info -->
                <div class="print-footer-right">${HOSPITAL_NAME} • ${HOSPITAL_ADDRESS}</div>
                
                ${visitsHTML}
            </body>
        </html>
    `;
}