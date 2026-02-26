
import type { ConsultationRecord } from "./model";
import { getPrintLogoHTML } from "@/features/shared/utils/print-branding";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { ObstetricSummaryResponse } from "@/features/common/obs-history/api/model/obs-summary-response";
import { formatDate, formatTimeFromString } from "@/core/utils/date-fmt";

// Define a minimal PatientDetails interface if not importing from Gynac to avoid circular deps or tight coupling
// or import it if appropriate. Here we mirror the structure expected.
export interface PatientDetails {
    patientId: string;
    name?: string | null;
    age?: number | null;
    dob?: string | null;
    bloodGroup?: string | null;
    bloodRhFactor?: string | null;
    place?: string | null;
    mobile?: string | null;
    phone?: string | null;
    salutation?: string | null;
}


export function generateConsultationPrintHTML(
    visits: ConsultationRecord[],
    patientDetails: PatientDetails | null,
    obsSummary: ObstetricSummaryResponse | null,
    printDateTime: string,
    printDateFull: string,
    currentUserFullName: string,
    logoUrl?: string
) {
    const formatDateDisplay = (dateString: string | null | undefined): string => {
        if (!dateString) return '-';
        return formatDate(new Date(dateString));
    };

    const formatTiming = (timing: string | null | undefined): string => {
        if (!timing) return '-';
        return timing.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };

    // Format patient details
    const patientName = `${patientDetails?.salutation || ''} ${patientDetails?.name || '-'}`.trim();
    const age = patientDetails?.age ? `${patientDetails.age}y` : '';
    const gender = "Female";
    const bloodGroup = patientDetails?.bloodGroup ? `| Blood: ${patientDetails.bloodGroup}${patientDetails.bloodRhFactor || ''}` : '';
    const patientInfo = `${age} / ${gender} ${bloodGroup}`.trim();
    const dob = patientDetails?.dob ? formatDateDisplay(patientDetails.dob) : '-';

    // Format Obs Summary for Header
    let obsSummaryString = '';
    if (obsSummary) {
        const parts = [];
        if (obsSummary.gravida !== null) parts.push(`G${obsSummary.gravida}`);
        if (obsSummary.para !== null) parts.push(`P${obsSummary.para}`);
        if (obsSummary.totalLivingChildren !== null) parts.push(`L${obsSummary.totalLivingChildren}`);
        if (obsSummary.totalAbortions !== null) parts.push(`A${obsSummary.totalAbortions}`);
        if (obsSummary.totalMiscarriages !== null) parts.push(`M${obsSummary.totalMiscarriages}`);
        if (obsSummary.ectopic !== null) parts.push(`E${obsSummary.ectopic}`);

        if (parts.length > 0) {
            obsSummaryString = parts.join(' ');
        }
    }

    const visitsHTML = visits.map((visit, index) => {
        const recordId = `#VISIT-${visit.visitId || '000'}`;
        const seenBy = visit.doctorName || currentUserFullName || '-';

        // Complaints processing
        const complaintsContent = visit.complaints
            ? visit.complaints.split('\n').filter(c => c.trim()).map(c => `<div>${c}</div>`).join('')
            : '<span class="text-gray-500 italic">-</span>';

        // Investigations split
        const labTestsRaw = visit.investigations?.filter(i => i.test).map(i => i.test).join(', ');
        const labTestsContent = labTestsRaw || '<span class="text-gray-500 italic">-</span>';

        const scansRaw = visit.investigations?.filter(i => i.scans).map(i => i.scans).join(', ');
        const scansContent = scansRaw || '<span class="text-gray-500 italic">-</span>';

        return `
        <div class="max-w-4xl mx-auto bg-white p-6 ${index > 0 ? 'page-break mt-8 border-t-4 border-dashed border-gray-300 pt-8' : ''}" style="${index > 0 ? 'page-break-before: always;' : ''}">
            <!-- Header -->
            <div class="mb-2">
                <div class="relative flex justify-between items-start mb-2 pt-2">
                    <div class="flex flex-col gap-2 relative z-10">
                        <!-- Visit Information (Left Aligned) -->
                        <div class="text-left flex flex-col gap-0.5">
                            <div class="text-xs text-black"><span class="font-light mr-1">Consulted by:</span> <span class="font-medium">${seenBy}</span></div>
                            <div class="text-xs text-black"><span class="font-bold">Date:</span> ${formatDateDisplay(visit.visitDate)} <span class="font-bold ml-2">Time:</span> ${formatTimeFromString(visit.visitTime)}</div>
                            <div class="text-xs text-black"><span class="font-bold">Category:</span> ${visit.visitCategory || '-'}</div>
                            <div class="text-xs text-black"><span class="font-bold">Type:</span> ${visit.visitType || '-'}</div>
                            <div class="text-xs text-black">
                                <span class="font-bold">Obs Score:</span> ${obsSummaryString || '-'}
                                ${visit.lmp ? `<span class="ml-2"><span class="font-bold">LMP:</span> ${formatDateDisplay(visit.lmp)}</span>` : ''}
                                ${visit.scanEdd ? `<span class="ml-2"><span class="font-bold">EDD:</span> ${formatDateDisplay(visit.scanEdd)}</span>` : ''}
                                <span class="ml-2"><span class="font-bold">Status:</span> ${visit.patientStatus || '-'}</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Centered Heading with Logo -->
                    <div class="absolute inset-x-0 top-0 flex flex-col items-center justify-center pointer-events-none">
                        ${getPrintLogoHTML(logoUrl)}
                        <h1 class="text-xl font-bold text-gray-900 uppercase tracking-tight pointer-events-auto">Consultation Visit Summary</h1>
                        
                    </div>

                    <div class="text-right relative z-10 w-48">
                        <div class="text-[10px] font-bold text-black uppercase tracking-wider mb-0.5">Patient Information</div>
                        <h2 class="text-lg font-bold text-black leading-tight">${patientName}</h2>
                        <div class="text-xs text-black">${patientInfo}</div>
                        <div class="text-[10px] text-black mt-0.5">WNID: ${patientDetails?.patientId || '-'}</div>
                        <div class="text-[10px] text-black">Phone: ${patientDetails?.phone || patientDetails?.mobile || '-'}</div>
                        
                    </div>
                </div>
            </div>

            <hr class="border-gray-200 mb-4">

            <!-- Clinical Information -->
            <div class="mb-4">
                <div class="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-2">Clinical Information</div>
                <div class="border border-gray-200 rounded-md overflow-hidden">
                    <table class="w-full text-left border-collapse">
                        <tr class="border-b border-gray-200">
                            <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200 align-top">Presenting Complaints</td>
                            <td class="px-3 py-1.5 text-xs text-gray-900 align-top">
                                ${complaintsContent}
                            </td>
                        </tr>
                        <tr class="border-b border-gray-200">
                            <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200 align-top">Diagnosis</td>
                            <td class="px-3 py-1.5 text-xs text-gray-900 align-top">
                                ${visit.diagnosis || '<span class="text-gray-500 italic">-</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase border-r border-gray-200 align-top">Plan of Management</td>
                             <td class="px-3 py-1.5 text-xs text-gray-900 align-top">
                                ${visit.planOfManagement || '<span class="text-gray-500 italic">-</span>'}
                            </td>
                        </tr>
                    </table>
                </div>
            </div>

            <!-- Investigations -->
             <div class="mb-4">
                <div class="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-2">Investigations</div>
                <div class="border border-gray-200 rounded-md overflow-hidden">
                    <table class="w-full text-left border-collapse">
                        <tr class="border-b border-gray-200">
                            <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200 align-top">Laboratory Tests</td>
                            <td class="px-3 py-1.5 text-xs text-gray-900 align-top">
                                ${labTestsContent}
                            </td>
                        </tr>
                        <tr>
                            <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase border-r border-gray-200 align-top">Scans/Imaging</td>
                             <td class="px-3 py-1.5 text-xs text-gray-900 align-top">
                                ${scansContent}
                            </td>
                        </tr>
                    </table>
                </div>
            </div>

            <!-- Prescriptions -->
            <div class="mb-4">
                <div class="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-2">Prescriptions</div>
                <div class="border border-gray-200 rounded-md overflow-hidden">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="bg-gray-50 border-b border-gray-200">
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-1/4 border-r border-gray-200">Medicine Name</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-16 border-r border-gray-200">Dose</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-20 border-r border-gray-200">Timing</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-20 border-r border-gray-200">Frequency</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-16 border-r border-gray-200">Duration</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase">Instructions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-200 bg-white">
                            ${visit.prescriptions && visit.prescriptions.length > 0 ? visit.prescriptions.map(p => `
                                <tr>
                                    <td class="px-3 py-1.5 text-xs font-bold text-gray-900 border-r border-gray-200 uppercase">
                                        ${p.medName || '-'}
                                    </td>
                                    <td class="px-3 py-1.5 text-xs text-gray-900 border-r border-gray-200">${p.dose || '-'}</td>
                                    <td class="px-3 py-1.5 text-xs text-gray-900 border-r border-gray-200">${formatTiming(p.medIntakeTiming)}</td>
                                    <td class="px-3 py-1.5 text-xs text-gray-900 font-mono border-r border-gray-200">${p.frequency || '-'}</td>
                                    <td class="px-3 py-1.5 text-xs text-gray-900 border-r border-gray-200">${p.duration || '-'}</td>
                                    <td class="px-3 py-1.5 text-xs text-gray-900">${p.instructions || '-'}</td>
                                </tr>
                            `).join('') : `
                                <tr>
                                    <td colspan="6" class="px-3 py-4 text-center text-xs text-gray-500">No prescriptions recorded for this visit.</td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Follow-up -->
            <div class="mb-6">
                <div class="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-2">Follow-up Plan</div>
                <div class="border border-gray-200 rounded-md overflow-hidden">
                    <table class="w-full text-left border-collapse">
                        <tr class="border-b border-gray-200">
                             <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200">Recommended Date</td>
                             <td class="px-3 py-1.5 text-xs font-medium text-gray-900 w-1/4 border-r border-gray-200">
                                ${visit.followUpDate ? formatDateDisplay(visit.followUpDate) : '-'}
                             </td>
                             <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200">Follow Up In</td>
                             <td class="px-3 py-1.5 text-xs font-medium text-gray-900 w-1/4">
                                ${visit.followUpValue ? `${visit.followUpValue} ${visit.followUpUnit || ''}` : '-'}
                             </td>
                        </tr>
                        <tr class="border-b border-gray-200">
                             <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200">Mode</td>
                             <td class="px-3 py-1.5 text-xs font-medium text-gray-900 w-3/4" colspan="3">
                                ${formatTiming(visit.followUpMode)}
                             </td>
                        </tr>
                        <tr class="bg-gray-50 border-b border-gray-200">
                             <td colspan="4" class="px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase">Instructions</td>
                        </tr>
                        <tr>
                            <td colspan="4" class="px-3 py-1.5 text-xs text-gray-900">
                                ${visit.followUpInstructions || '-'}
                            </td>
                        </tr>
                    </table>
                </div>
            </div>

            <hr class="border-gray-800 mb-4">

            <!-- Footer -->
            <div class="flex justify-between items-end w-full">
                <div class="text-[10px] text-black font-bold w-1/3">
                   Report Generated: ${printDateTime}<br>
                   WMN HEALTHCARE
                </div>
                <div class="text-[10px] text-black font-bold text-center w-1/3">
                   Page ${index + 1} of ${visits.length}
                </div>
                <div class="text-right flex flex-col items-end w-1/3">
                    ${visit.doctorSignature ? `<img src="${serverFileUrlSafe(visit.doctorSignature)}" alt="Signature" class="h-12 w-auto mb-1 object-contain" />` : ''}
                    <div class="text-sm font-bold text-gray-900 border-t border-gray-300 pt-1 inline-block min-w-[120px]">Dr. ${seenBy}</div>
                    ${visit.doctorQualification ? `<div class="text-[10px] text-gray-600">${visit.doctorQualification}</div>` : ''}
                    ${visit.doctorRegistrationNo ? `<div class="text-[10px] text-gray-600">Reg No: ${visit.doctorRegistrationNo}</div>` : ''}
                </div>
            </div>
        </div>
        `;
    }).join('');

    return `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <title>Consultation Visits - ${printDateFull}</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <style>
                    @page { margin: 0; size: A4; }
                    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background-color: #f3f4f6; }
                    @media print { 
                        body { background-color: white; }
                        .page-break { page-break-before: always; } 
                        .max-w-4xl { max-width: none; width: 100%; box-shadow: none; border: none; padding: 1cm !important; }
                    }
                </style>
            </head>
            <body class="py-2">
                ${visitsHTML}
            </body>
        </html>
    `;
}
