import { formatDate, formatTimeFromString } from "@/core/utils/date-fmt";
import type { VisitSummaryPrint, PatientDetails } from "../../api/index/gynac-model-schema";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { getPrintLogoHTML } from "@/features/shared/utils/print-branding";

export function generateVisitPrintHTML(
    visits: VisitSummaryPrint[],
    patientDetails: PatientDetails | null,
    printDateTime: string,
    printDateFull: string,
    currentUserFullName: string,
    logoUrl: string
) {
    const HOSPITAL_NAME = "WMN HEALTHCARE";
    const HOSPITAL_ADDRESS = "Bangalore, Karnataka";

    const formatDateDisplay = (dateString: string | null | undefined): string => {
        if (!dateString) return '-';
        return formatDate(new Date(dateString));
    };

    const formatTiming = (timing: string | null | undefined): string => {
        if (!timing) return '-';
        return timing.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };

    const formatVisitTime = (time: string | null | undefined): string => {
        if (!time) return '-';
        if (time.toLowerCase() === 'string') return '-';
        return formatTimeFromString(time);
    };

    /**
     * Build dosage and schedule HTML - only shows fields with values
     * No labels or placeholders for missing fields
     */
    const buildDosageSchedule = (p: any): string => {
        const fields: string[] = [];

        if (p.dose) {
            fields.push(`<div><span style="font-weight:600;">Dose:</span> ${p.dose}</div>`);
        }

        if (p.medIntakeTiming) {
            fields.push(`<div><span style="font-weight:600;">Timing:</span> ${formatTiming(p.medIntakeTiming)}</div>`);
        }

        if (p.frequency) {
            fields.push(`<div><span style="font-weight:600;">Frequency:</span> ${p.frequency}</div>`);
        }

        if (p.duration) {
            fields.push(`<div><span style="font-weight:600;">Duration:</span> ${p.duration}</div>`);
        }

        return fields.length > 0
            ? fields.join('')
            : '<span style="color:#6b7280;font-style:italic;">-</span>';
    };

    const visitsHTML = visits.map((visit, index) => {
        const seenBy = visit.docName || currentUserFullName || "-";
        const doctorSignatureUrl = serverFileUrlSafe(visit.docSignature);

        const pName = visit.name || patientDetails?.name || "-";
        const pAge = visit.age ? `${visit.age}y` : (patientDetails?.age ? `${patientDetails.age}y` : "-");
        const pGender = "Female";
        const pId = visit.patientId || patientDetails?.patientId || "-";
        const pPhone = visit.phone || patientDetails?.mobile || patientDetails?.phone || "-";

        const complaintsContent = visit.presentComplaints
            ? visit.presentComplaints.split('\n').filter(c => c.trim()).map(c => `<div>${c}</div>`).join('')
            : '<span style="color:#6b7280;">-</span>';

        const labTestsContent = visit.labs || '<span style="color:#6b7280;">-</span>';
        const scansContent = visit.scans || '<span style="color:#6b7280;">-</span>';

        return `
        <div class="print-page ${index > 0 ? 'page-break-before' : ''}">
            <div class="print-footer-right">
            </div>
            <!-- Header -->
            <div class="header-section">
                <div class="header-content">
                    <!-- Left: Visit Information -->
                    <div class="visit-info">
                        <div style="font-size:10px;color:black;">
                            <span style="font-weight:300;margin-right:4px;">Consulted by:</span> 
                            <span style="font-weight:bold;">${seenBy}</span>
                        </div>
                        <div style="font-size:10px;color:black;">
                            <span style="font-weight:bold;">Date:</span> ${formatDateDisplay(visit.visitDate)} 
                            <span style="font-weight:bold;margin-left:8px;">Time:</span> ${formatVisitTime(visit.visitTime)}
                        </div>
                        <div style="font-size:10px;color:black;">
                            <span style="font-weight:bold;">Mode:</span> ${visit.consultationMode || '-'}
                        </div>
                        <div style="font-size:10px;color:black;">
                            <span style="font-weight:bold;">Type:</span> Gynae
                        </div>
                    </div>
                    
                    <!-- Center: Logo & Title -->
                    <div class="center-logo">
                        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding-top:4px;">
                            <div class="logo-wrap">${getPrintLogoHTML(logoUrl)}</div>
                            <h1 style="font-size:16px;font-weight:bold;color:#111827;text-transform:uppercase;letter-spacing:-0.025em;margin-top:6px;text-align:center;white-space:nowrap;">
                                GYNAECOLOGICAL VISIT SUMMARY
                            </h1>
                        </div>
                    </div>

                    <!-- Right: Patient Information -->
                    <div class="patient-info">
                        <div style="font-size:9px;font-weight:bold;color:black;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:2px;">
                            PATIENT INFORMATION
                        </div>
                        <h2 style="font-size:16px;font-weight:bold;color:black;line-height:1.1;text-transform:uppercase;">${pName}</h2>
                        <div style="font-size:10px;color:black;margin-top:2px;">${pAge} / ${pGender}</div>
                        <div style="font-size:10px;color:black;margin-top:2px;">WNID: ${pId}</div>
                        <div style="font-size:10px;color:black;">Phone: ${pPhone}</div>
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
                        </table>
                    </div>
                </div>

                <!-- Diagnosis -->
                <div class="section mb-4">
                    <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                        Diagnosis
                    </div>
                    <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
                        <table style="width:100%;border-collapse:collapse;">
                            <thead>
                                <tr style="background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">
                                    <th style="padding:6px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:33%;border-right:1px solid #e5e7eb;">Diagnosis</th>
                                    <th style="padding:6px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:33%;border-right:1px solid #e5e7eb;">Treatment / Plan</th>
                                    <th style="padding:6px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:33%;">Notes</th>
                                </tr>
                            </thead>
                            <tbody style="border-spacing:0;">
                                ${visit.diagnosisEntityList && visit.diagnosisEntityList.length > 0 ?
                visit.diagnosisEntityList.map(d => `
                                        <tr style="border-bottom:1px solid #e5e7eb;">
                                            <td style="padding:6px 12px;font-size:12px;font-weight:bold;color:#111827;border-right:1px solid #e5e7eb;text-transform:uppercase;">${d.diagnosisName || d.icdCode || '-'}</td>
                                            <td style="padding:6px 12px;font-size:12px;color:#111827;border-right:1px solid #e5e7eb;">${d.diagnosisTreatment || '-'}</td>
                                            <td style="padding:6px 12px;font-size:12px;color:#111827;">${d.notes || '-'}</td>
                                        </tr>
                                    `).join('') : `
                                        <tr>
                                            <td colspan="3" style="padding:16px;text-align:center;font-size:12px;color:#6b7280;font-style:italic;">No diagnosis recorded.</td>
                                        </tr>
                                    `}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Clinical Remarks -->
                <div class="section mb-4">
                    <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                        Clinical Remarks
                    </div>
                    <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;padding:12px;background-color:white;">
                        <p style="font-size:12px;color:#111827;margin:0;">
                            ${visit.remarks || '<span style="color:#6b7280;font-style:italic;">-</span>'}
                        </p>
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
                                    Laboratory Tests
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

                <!-- Prescriptions - Print-Friendly 3-Column Layout -->
                <div class="section mb-4">
                    <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                        Prescriptions
                    </div>

                    <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
                        <table class="prescription-table" style="width:100%;border-collapse:collapse;table-layout:fixed;">
                            <thead>
                                <tr style="background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:20%;border-right:1px solid #e5e7eb;text-align:left;vertical-align:middle;">
                                        Medicine
                                    </th>
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:30%;border-right:1px solid #e5e7eb;text-align:left;vertical-align:middle;">
                                        Dosage & Schedule
                                    </th>
                                    <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:50%;text-align:left;vertical-align:middle;">
                                        Instructions
                                    </th>
                                </tr>
                            </thead>
                            <tbody style="border-spacing:0;">
                                ${visit.prescriptionDetailsEntityList && visit.prescriptionDetailsEntityList.length > 0 ?
                visit.prescriptionDetailsEntityList.map((p, idx) => `
                                        <tr style="border-bottom:1px solid #e5e7eb;page-break-inside:avoid;">
                                            <!-- Medicine Column -->
                                            <td style="padding:8px 12px;font-size:12px;font-weight:bold;color:#111827;border-right:1px solid #e5e7eb;background-color:#f9fafb;text-transform:uppercase;vertical-align:top;word-break:break-word;overflow-wrap:anywhere;">
                                                ${p.medName || '-'}
                                            </td>

                                            <!-- Dosage & Schedule Column -->
                                            <td style="padding:8px 12px;font-size:12px;color:#111827;border-right:1px solid #e5e7eb;vertical-align:top;line-height:1.6;">
                                                ${buildDosageSchedule(p)}
                                            </td>

                                            <!-- Instructions Column -->
                                            <td style="padding:8px 12px;font-size:12px;color:#111827;vertical-align:top;line-height:1.5;word-wrap:break-word;overflow-wrap:anywhere;word-break:break-word;white-space:normal;">
                                                ${p.instructions || '-'}
                                            </td>
                                        </tr>
                                    `).join('') : `
                                        <tr>
                                            <td colspan="3" style="padding:16px;text-align:center;font-size:12px;color:#6b7280;font-style:italic;">
                                                No prescriptions recorded for this visit.
                                            </td>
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
                                    ${visit.followUpInstruction || '-'}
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
                            ${doctorSignatureUrl ? `<img src="${doctorSignatureUrl}" style="height:48px;object-fit:contain;" alt="Dr Signature" />` : ""}
                        </div>
                        <div style="text-align:left;">
                            <div style="font-size:14px;font-weight:bold;color:#111827;border-top:1px solid #d1d5db;padding-top:4px;display:inline-block;min-width:120px;">
                                ${seenBy}
                            </div>
                            <div style="font-size:10px;color:#4b5563;margin-top:2px;">${visit.docQualification || '-'}</div>
                            <div style="font-size:10px;color:#4b5563;">Reg. No: ${visit.docRegistrationNo || '-'}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;
    }).join('');

    const documentTitle = `Gynaecology_Visit-${printDateFull}`;

    return `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <title>${documentTitle}</title>
                <script src="https://unpkg.com/pagedjs/dist/paged.polyfill.js"></script>
                <style>
                    /* Print Styles */
                    @page { 
                        margin: 1.5cm !important; 
                        size: A4; 
                        @top-center { content: element(doc-header); }
                        @bottom-left { content: element(print-footer-left); }
                        @bottom-center { content: "Page " counter(page) " of " counter(pages); }
                        @bottom-right { content: element(print-footer-right); }
                    }
                    
                    * { box-sizing: border-box; }
                    
                    body { 
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                        margin: 0; 
                        padding: 20px;
                        background-color: #f3f4f6;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        color: #111827;
                        line-height: 1.5;
                    }
                    
                    .print-page {
                        max-width: 900px;
                        margin: 0 auto 40px auto;
                        background: white;
                        padding: 24px;
                        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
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
                    
                    /* Prescription Table - Print Optimization */
                    .prescription-table {
                        width: 100%;
                        border-collapse: collapse;
                        table-layout: fixed;
                    }

                    .prescription-table thead {
                        display: table-header-group;
                    }

                    .prescription-table tbody {
                        display: table-row-group;
                    }

                    .prescription-table tr {
                        page-break-inside: avoid;
                    }

                    .prescription-table th,
                    .prescription-table td {
                        word-break: break-word;
                        overflow-wrap: anywhere;
                        word-wrap: break-word;
                        hyphens: auto;
                    }
                    
                    table { width: 100%; border-collapse: collapse; }
                    th, td { text-align: left; vertical-align: top; }
                    
                    @media print {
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
                            orphans: 3;
                            widows: 3;
                        }
                        
                        .page-break-before { page-break-before: always; }
                        
                        thead { display: table-header-group; }
                        tbody { display: table-row-group; }
                        
                        tr { page-break-inside: avoid; }
                        table { table-layout: fixed; }
                        th, td { 
                            word-break: break-word; 
                            overflow-wrap: anywhere;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                            hyphens: auto;
                        }
                        div[style*="overflow:hidden"] { overflow: visible !important; }
                        
                        .prescription-table {
                            width: 100%;
                            border-collapse: collapse;
                            table-layout: fixed;
                        }

                        .prescription-table thead {
                            display: table-header-group;
                        }

                        .prescription-table tbody {
                            display: table-row-group;
                        }

                        .prescription-table tr {
                            page-break-inside: avoid;
                        }

                        .prescription-table th,
                        .prescription-table td {
                            word-break: break-word;
                            overflow-wrap: anywhere;
                            word-wrap: break-word;
                            hyphens: auto;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                        }
                        
                        .footer-section > div:nth-of-type(2) > div:nth-child(1),
                        .footer-section > div:nth-of-type(2) > div:nth-child(2) {
                            display: none !important;
                        }
                    }
                    
                    @media screen {
                        .print-page:last-child { page-break-after: auto; margin-bottom: 0; }
                        .print-footer-right { display: none; }
                    }
                    
                    /* FOOTER STYLING - Shows on ALL pages */
                    #print-footer-left {
                        position: running(print-footer-left);
                        font-size: 8px;
                        color: #111827;
                        text-align: left;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        display: block;
                    }
                    
                    .print-footer-right {
                        position: running(print-footer-right);
                        font-size: 8px;
                        color: #111827;
                        text-align: right;
                        white-space: nowrap;
                    }
                </style>
            </head>
            <body>
            
                <!-- LEFT: Report Generated Timestamp -->
                <div id="print-footer-left">Report Generated: ${printDateTime}</div>
                
                <!-- RIGHT: Hospital Info -->
                <div class="print-footer-right">${HOSPITAL_NAME} • ${HOSPITAL_ADDRESS}</div>
                
                ${visitsHTML}
            </body>
        </html>
    `;
}

export default generateVisitPrintHTML;