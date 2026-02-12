import dayjs from "dayjs";
import type { VisitSummaryPrint, PatientDetails } from "../api/model-schema";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { getPrintLogoHTML } from "@/features/shared/utils/print-branding";

export function generateVisitPrintHTML(visits: VisitSummaryPrint[], patientDetails: PatientDetails | null, printDateTime: string, printDateFull: string, currentUserFullName: string, logoUrl: string) {
    // Hardcoded fallback data for hospital/clinic information
    const HOSPITAL_NAME = "WMN HEALTHCARE";
    const HOSPITAL_ADDRESS = "Bangalore, Karnataka";
    const DEFAULT_DOCTOR_NAME = "Dr. Consultant";

    const formatDate = (dateString: string | null | undefined): string => {
        if (!dateString) return '-';
        return dayjs(dateString).format('DD-MM-YYYY');
    };

    const formatTiming = (timing: string | null | undefined): string => {
        if (!timing) return '-';
        return timing.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };

    const formatVisitTime = (time: string | null | undefined): string => {
        if (!time) return '-';
        if (time.toLowerCase() === 'string') return '-';
        // Handle formats like "14:30:00" or just "14:30"
        const t = time.includes('T') ? time : `2000-01-01T${time}`;
        const d = dayjs(t);
        return d.isValid() ? d.format('h:mm A') : time;
    };

    const visitsHTML = visits.map((visit, index) => {
        const seenBy = visit.docName || currentUserFullName || DEFAULT_DOCTOR_NAME;
        const doctorSignatureUrl = serverFileUrlSafe(visit.docSignature);

        // Use patient info from visit object if available, else fallback to patientDetails
        const pName = visit.name || patientDetails?.name || 'Patient Name';
        const pAge = visit.age ? `${visit.age}y` : (patientDetails?.age ? `${patientDetails.age}y` : 'N/A');
        const pGender = "Female";
        const pId = visit.patientId || patientDetails?.patientId || 'N/A';
        const pPhone = visit.phone || patientDetails?.mobile || patientDetails?.phone || '-';

        // Complaints processing
        const complaintsContent = visit.presentComplaints
            ? visit.presentComplaints.split('\n').filter(c => c.trim()).map(c => `<div>${c}</div>`).join('')
            : '<span class="text-gray-500 italic">-</span>';

        // Investigations
        const labTestsContent = visit.labs || '<span class="text-gray-500 italic">-</span>';
        const scansContent = visit.scans || '<span class="text-gray-500 italic">-</span>';

        return `
        <div class="max-w-4xl mx-auto bg-white p-6 ${index > 0 ? 'mt-8 border-t-4 border-dashed border-gray-300 pt-8' : ''}">
            <!-- Header -->
            <div class="mb-2">
                <div class="relative flex justify-between items-start mb-2 pt-1">
                    <!-- Left: Visit Information -->
                    <div class="flex flex-col relative z-10 w-1/3">
                        <div class="text-left flex flex-col gap-0.5">
                            <div class="text-[10px] text-black"><span class="font-light mr-1">Consulted by:</span> <span class="font-bold">${seenBy}</span></div>
                            <div class="text-[10px] text-black"><span class="font-bold">Date:</span> ${formatDate(visit.visitDate)} <span class="font-bold ml-2">Time:</span> ${formatVisitTime(visit.visitTime)}</div>
                            <div class="text-[10px] text-black"><span class="font-bold">Mode:</span> ${visit.consultationMode || '-'}</div>
                            <div class="text-[10px] text-black"><span class="font-bold">Type:</span> Gynae</div>
                            
                            <div class="text-[10px] text-black"><span class="font-bold">SCAN EDD:</span> ${visit.followUpDate ? formatDate(visit.followUpDate) : '-'}</div>
                        </div>
                    </div>
                    
                    <!-- Center: Heading with Logo -->
                    <div class="absolute inset-x-0 top-0 flex flex-col items-center justify-center pointer-events-none w-full">
                        <div class="flex flex-col items-center pt-1">
                            ${getPrintLogoHTML(logoUrl)}
                            <h1 class="text-lg font-bold text-gray-900 uppercase tracking-tight pointer-events-auto mt-1">GYNAECOLOGY VISIT SUMMARY </h1>
                        </div>
                    </div>

                    <!-- Right: Patient Information -->
                    <div class="text-right relative z-10 w-1/3">
                        <div class="text-[9px] font-bold text-black uppercase tracking-wider mb-0.5">PATIENT INFORMATION</div>
                        <h2 class="text-base font-bold text-black leading-tight uppercase">${pName}</h2>
                        <div class="text-[10px] text-black">${pAge} / ${pGender}</div>
                        <div class="text-[10px] text-black mt-0.5">WNID: ${pId}</div>
                        <div class="text-[10px] text-black">Phone: ${pPhone}</div>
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
                            <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200 align-top">Chief Complaints</td>
                            <td class="px-3 py-1.5 text-xs text-gray-900 align-top">
                                ${complaintsContent}
                            </td>
                        </tr>
                    </table>
                </div>
            </div>

            <!-- Diagnosis -->
            <div class="mb-4">
                <div class="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-2">Diagnosis</div>
                <div class="border border-gray-200 rounded-md overflow-hidden">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="bg-gray-50 border-b border-gray-200">
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-1/3 border-r border-gray-200">Diagnosis</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-1/3 border-r border-gray-200">Treatment / Plan</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-1/3">Notes</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-200 bg-white">
                            ${visit.diagnosisEntityList && visit.diagnosisEntityList.length > 0 ? visit.diagnosisEntityList.map(d => `
                                <tr>
                                    <td class="px-3 py-1.5 text-xs font-bold text-gray-900 border-r border-gray-200 uppercase">${d.diagnosisName || d.icdCode || '-'}</td>
                                    <td class="px-3 py-1.5 text-xs text-gray-900 border-r border-gray-200">${d.diagnosisTreatment || '-'}</td>
                                    <td class="px-3 py-1.5 text-xs text-gray-900">${d.notes || '-'}</td>
                                </tr>
                            `).join('') : `
                                <tr>
                                    <td colspan="3" class="px-3 py-4 text-center text-xs text-gray-500 italic">No diagnosis recorded.</td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Clinical Remarks -->
            <div class="mb-4">
                <div class="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-2">Clinical Remarks</div>
                <div class="border border-gray-200 rounded-md overflow-hidden p-3 bg-white">
                    <p class="text-xs text-gray-900">
                        ${visit.remarks || '<span class="text-gray-500 italic">-</span>'}
                    </p>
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
                            ${visit.prescriptionDetailsEntityList && visit.prescriptionDetailsEntityList.length > 0 ? visit.prescriptionDetailsEntityList.map(p => `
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
                                ${visit.followUpDate ? formatDate(visit.followUpDate) : '-'}
                             </td>
                             <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200">Mode</td>
                             <td class="px-3 py-1.5 text-xs font-medium text-gray-900 w-1/4">
                                ${formatTiming(visit.followUpMode)}
                             </td>
                        </tr>
                        <tr class="bg-gray-50 border-b border-gray-200">
                            <td colspan="4" class="px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase">Instructions</td>
                        </tr>
                        <tr>
                            <td colspan="4" class="px-3 py-1.5 text-xs text-gray-900">
                                ${visit.followUpInstruction || '-'}
                            </td>
                        </tr>
                    </table>
                </div>
            </div>

            <hr class="border-gray-800 mb-4">

            <!-- Footer -->
            <div class="flex justify-between items-end">
                <div class="text-[10px] text-black font-bold">
                   Report Generated: ${printDateTime}<br>
                   ${HOSPITAL_NAME}<br>
                   ${HOSPITAL_ADDRESS}
                </div>
                <div class="text-[9px] text-black">
                     Page ${index + 1} of ${visits.length}
                </div>
                <div class="text-right">
                    <div class="mb-1 flex justify-end">
                        ${doctorSignatureUrl
                ? `<img src="${doctorSignatureUrl}" class="h-12 object-contain" alt="Dr Signature" />`
                : `<span class="text-3xl text-gray-400 italic" style="font-family: 'Brush Script MT', cursive; transform: rotate(-5deg);">${seenBy}</span>`
            }
                    </div>
                    <div class="text-right">
                        <div class="text-sm font-bold text-gray-900 border-t border-gray-300 pt-1 inline-block min-w-[120px]">Dr. ${seenBy}</div>
                        <div class="text-[10px] text-gray-600 mt-0.5">${visit.docQualification || 'MBBS, MD (OBG)'}</div>
                        <div class="text-[10px] text-gray-600">Reg. No: ${visit.docRegistrationNo || '-'}</div>
                    </div>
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
