import { formatDate, formatTimeFromString } from "@/core/utils/date-fmt";
import type { VisitSummaryPrint } from "../../api/index/gynac-model-schema";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { getPrintLogoHTML } from "@/features/shared/utils/print-branding";

export const formatDateDisplay = (dateString: string | null | undefined): string => {
    if (!dateString) return '-';
    return formatDate(new Date(dateString));
};

export const formatTiming = (timing: string | null | undefined): string => {
    if (!timing) return '-';
    return timing.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

export const formatVisitTime = (time: string | null | undefined): string => {
    if (!time) return '-';
    if (time.toLowerCase() === 'string') return '-';
    return formatTimeFromString(time);
};

export const buildDosageSchedule = (p: any, tPresc: any): string => {
    const fields: string[] = [];

    if (p.dose) {
        fields.push(`<div><span style="font-weight:600;">${tPresc("columns.dose")}:</span> ${p.dose}</div>`);
    }

    if (p.medIntakeTiming) {
        fields.push(`<div><span style="font-weight:600;">${tPresc("columns.timing")}:</span> ${formatTiming(p.medIntakeTiming)}</div>`);
    }

    if (p.frequency) {
        fields.push(`<div><span style="font-weight:600;">${tPresc("columns.frequency")}:</span> ${p.frequency}</div>`);
    }

    if (p.duration) {
        fields.push(`<div><span style="font-weight:600;">${tPresc("columns.duration")}:</span> ${p.duration}</div>`);
    }

    return fields.length > 0
        ? fields.join('')
        : '<span style="color:#6b7280;font-style:italic;">-</span>';
};

export interface PrintContext {
    t: (key: string) => string;
    tPresc: (key: string) => string;
    logoUrl: string;
}

export const buildVisitPageHTML = (visit: VisitSummaryPrint, index: number, ctx: PrintContext): string => {
    const { t, tPresc, logoUrl } = ctx;

    return `
    <div class="print-page ${index > 0 ? 'page-break-before' : ''}">
        <div class="print-footer-right"></div>
        
        <!-- Header Section -->
        ${buildHeaderSection(visit, logoUrl, t)}

        <!-- Content Body -->
        <div class="content-body">
            ${buildClinicalInfo(visit, t)}
            ${buildDiagnosisSection(visit, t)}
            ${buildRemarksSection(visit, t)}
            ${buildInvestigationsSection(visit, t)}
            ${buildPrescriptionsSection(visit, t, tPresc)}
            ${buildFollowUpSection(visit, t)}
        </div>

        <!-- Footer Section -->
        ${buildFooterSection(visit)}
    </div>
    `;
};

const buildHeaderSection = (visit: VisitSummaryPrint, logoUrl: string, t: any) => {
    const seenBy = visit.docName || "-";
    const pName = visit.name || "-";
    const pAge = visit.age ? `${visit.age}y` : "-";
    const pId = visit.patientId || "-";
    const pPhone = visit.phone || "-";

    return `
    <div class="header-section">
        <div class="header-content">
            <!-- Left: Visit Information -->
            <div class="visit-info">
                <div style="font-size:10px;color:black;">
                    <span style="font-weight:300;margin-right:4px;">${t("visit.details.seen.by")}:</span> 
                    <span style="font-weight:bold;">${seenBy}</span>
                </div>
                <div style="font-size:10px;color:black;">
                    <span style="font-weight:bold;">${t("visit.details.date")}:</span> ${formatDateDisplay(visit.visitDate)} 
                    <span style="font-weight:bold;margin-left:8px;">${t("visit.details.time")}:</span> ${formatVisitTime(visit.visitTime)}
                </div>
                <div style="font-size:10px;color:black;">
                    <span style="font-weight:bold;">${t("filter.mode")}:</span> ${visit.consultationMode || '-'}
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
                        ${t("visit.details.printTitle")}
                    </h1>
                </div>
            </div>

            <!-- Right: Patient Information -->
            <div class="patient-info">
                <div style="font-size:9px;font-weight:bold;color:black;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:2px;">
                  ${t("visit.details.patientInfo")}
                </div>
                <h2 style="font-size:16px;font-weight:bold;color:black;line-height:1.1;text-transform:uppercase;">${pName}</h2>
                <div style="font-size:10px;color:black;margin-top:2px;">${pAge} / Female</div>
                <div style="font-size:10px;color:black;margin-top:2px;">WNID: ${pId}</div>
                <div style="font-size:10px;color:black;">Phone: ${pPhone}</div>
            </div>
        </div>
        <hr style="border-color:#e5e7eb;margin:16px 0;">
    </div>
    `;
};

const buildClinicalInfo = (visit: VisitSummaryPrint, t: any) => {
    const complaintsHtml = visit.presentComplaints
        ? visit.presentComplaints.split('\n').filter(c => c.trim()).map(c => `<div>${c}</div>`).join('')
        : '<span style="color:#6b7280;">-</span>';

    return `
    <div class="section mb-4">
        <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
            Clinical Information
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
            <table style="width:100%;border-collapse:collapse;">
                <tr style="border-bottom:1px solid #e5e7eb;">
                    <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;vertical-align:top;">
                        ${t("present.complaint.title")}
                    </td>
                    <td style="padding:6px 12px;font-size:12px;color:#111827;vertical-align:top;">
                        ${complaintsHtml}
                    </td>
                </tr>
            </table>
        </div>
    </div>
    `;
};

const buildDiagnosisSection = (visit: VisitSummaryPrint, t: any) => `
    <div class="section mb-4">
        <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
            ${t("tabs.diagnosis")}
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr style="background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">
                        <th style="padding:6px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:33%;border-right:1px solid #e5e7eb;">${t("tabs.diagnosis")}</th>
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
`;

const buildRemarksSection = (visit: VisitSummaryPrint, t: any) => `
    <div class="section mb-4">
        <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
            ${t("management.remarks")}
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;padding:12px;background-color:white;">
            <p style="font-size:12px;color:#111827;margin:0;">
                ${visit.remarks || '<span style="color:#6b7280;font-style:italic;">-</span>'}
            </p>
        </div>
    </div>
`;

const buildInvestigationsSection = (visit: VisitSummaryPrint, t: any) => {
    const labsHtml = visit.labs || '<span style="color:#6b7280;">-</span>';
    const scansHtml = visit.scans || '<span style="color:#6b7280;">-</span>';

    return `
    <div class="section mb-4">
        <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
            ${t("management.investigations.title")}
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
            <table style="width:100%;border-collapse:collapse;">
                <tr style="border-bottom:1px solid #e5e7eb;">
                    <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;vertical-align:top;">
                        ${t("management.lab.test")}
                    </td>
                    <td style="padding:6px 12px;font-size:12px;color:#111827;vertical-align:top;">
                        ${labsHtml}
                    </td>
                </tr>
                <tr>
                    <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;border-right:1px solid #e5e7eb;vertical-align:top;">
                        ${t("management.scans")}
                    </td>
                    <td style="padding:6px 12px;font-size:12px;color:#111827;vertical-align:top;">
                        ${scansHtml}
                    </td>
                </tr>
            </table>
        </div>
    </div>
    `;
};

const buildPrescriptionsSection = (visit: VisitSummaryPrint, t: any, tPresc: any) => `
    <div class="section mb-4">
        <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                  ${tPresc("section.title")}
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
            <table class="prescription-table" style="width:100%;border-collapse:collapse;table-layout:fixed;">
                <thead>
                    <tr style="background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">
                        <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:20%;border-right:1px solid #e5e7eb;text-align:left;vertical-align:middle;">
                            ${tPresc("columns.medicine.name")}
                        </th>
                        <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:30%;border-right:1px solid #e5e7eb;text-align:left;vertical-align:middle;">
                            Dosage & Schedule
                        </th>
                        <th style="padding:8px 12px;font-size:10px;font-weight:bold;color:#6b7280;text-transform:uppercase;width:50%;text-align:left;vertical-align:middle;">
                            ${tPresc("columns.instructions")}
                        </th>
                    </tr>
                </thead>
                <tbody style="border-spacing:0;">
                    ${visit.prescriptionDetailsEntityList && visit.prescriptionDetailsEntityList.length > 0 ?
        visit.prescriptionDetailsEntityList.map((p) => `
                            <tr style="border-bottom:1px solid #e5e7eb;page-break-inside:avoid;">
                                <td style="padding:8px 12px;font-size:12px;font-weight:bold;color:#111827;border-right:1px solid #e5e7eb;background-color:#f9fafb;text-transform:uppercase;vertical-align:top;word-break:break-word;overflow-wrap:anywhere;">
                                    ${p.medName || '-'}
                                </td>
                                <td style="padding:8px 12px;font-size:12px;color:#111827;border-right:1px solid #e5e7eb;vertical-align:top;line-height:1.6;">
                                    ${buildDosageSchedule(p, tPresc)}
                                </td>
                                <td style="padding:8px 12px;font-size:12px;color:#111827;vertical-align:top;line-height:1.5;word-wrap:break-word;overflow-wrap:anywhere;word-break:break-word;white-space:normal;">
                                    ${p.instructions || '-'}
                                </td>
                            </tr>
                        `).join('') : `
                            <tr>
                                <td colspan="3" style="padding:16px;text-align:center;font-size:12px;color:#6b7280;font-style:italic;">
                                    ${tPresc("section.empty.message")}
                                </td>
                            </tr>
                        `}
                </tbody>
            </table>
        </div>
    </div>
`;

const buildFollowUpSection = (visit: VisitSummaryPrint, t: any) => `
    <div class="section mb-6">
        <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
            ${t("management.followup.title")}
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;">
            <table style="width:100%;border-collapse:collapse;">
                <tr style="border-bottom:1px solid #e5e7eb;">
                    <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;">${t("management.followup.printTitle")}</td>
                    <td style="padding:6px 12px;font-size:12px;color:#111827;font-weight:500;width:25%;border-right:1px solid #e5e7eb;">
                        ${visit.followUpDate ? formatDateDisplay(visit.followUpDate) : '-'}
                    </td>
                    <td style="background-color:#f9fafb;padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;width:25%;border-right:1px solid #e5e7eb;">Mode</td>
                    <td style="padding:6px 12px;font-size:12px;color:#111827;font-weight:500;width:25%;">
                        ${formatTiming(visit.followUpMode)}
                    </td>
                </tr>
                <tr style="background-color:#f9fafb;border-bottom:1px solid #e5e7eb;">
                    <td colspan="4" style="padding:6px 12px;font-size:10px;font-weight:bold;color:#111827;text-transform:uppercase;">${t("management.printinstructions")}</td>
                </tr>
                <tr>
                    <td colspan="4" style="padding:6px 12px;font-size:12px;color:#111827;">
                        ${visit.followUpInstruction || '-'}
                    </td>
                </tr>
            </table>
        </div>
    </div>
`;

const buildFooterSection = (visit: VisitSummaryPrint) => {
    const seenBy = visit.docName || "-";
    const signatureUrl = serverFileUrlSafe(visit.docSignature);

    return `
    <div class="footer-section">
        <hr style="border-color:#1f2937;margin:16px 0 16px 0;">
        <div style="display:flex;justify-content:flex-start;align-items:flex-end;">
            <div style="text-align:left;">
                <div style="font-size:10px;font-weight:bold;color:#1e40af;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px;">
                    CONSULTANT DETAILS
                </div>
                <div style="margin-bottom:4px;display:flex;justify-content:flex-start;">
                    ${signatureUrl ? `<img src="${signatureUrl}" style="height:48px;object-fit:contain;" alt="Dr Signature" />` : ""}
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
    `;
};
