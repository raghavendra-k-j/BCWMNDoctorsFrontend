import dayjs from "dayjs";
import type { VisitDetailsResponse, PatientDetails } from "../api/model-schema";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { getPrintLogoHTML } from "@/features/shared/utils/print-branding";

export function generateVisitPrintHTML(visits: VisitDetailsResponse[], patientDetails: PatientDetails | null, printDateTime: string, printDateFull: string, currentUserFullName: string, logoUrl: string) {
    // Hardcoded fallback data for hospital/clinic information
    const HOSPITAL_NAME = "WMN HEALTHCARE";
    const HOSPITAL_ADDRESS = "Bangalore, Karnataka";
    // const HOSPITAL_CONTACT = "Tel: +91 80 2698 3333 / 22 / 00";
    // const HOSPITAL_EMAIL = "info@wmhospital.in";
    const DEFAULT_DOCTOR_NAME = "Dr. Consultant";

    const formatDate = (dateString: string | null | undefined): string => {
        if (!dateString) return '-';
        return dayjs(dateString).format('DD-MM-YYYY');
    };

    const formatTiming = (timing: string | null | undefined): string => {
        if (!timing) return '-';
        return timing.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };
    const formatFollowUpMode = (timing: string | null | undefined): string => {
        if (!timing) return '-';
        return timing.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };


    // Format patient details with fallbacks
    const patientName = patientDetails?.name
        ? `${patientDetails?.salutation || ''} ${patientDetails.name}`.trim()
        : 'Patient Name';
    const age = patientDetails?.age ? `${patientDetails.age}y` : 'N/A';
    const gender = "Female"; // Gynac module implies Female
    const bloodGroup = patientDetails?.bloodGroup
        ? `| Blood: ${patientDetails.bloodGroup}${patientDetails.bloodRhFactor || ''}`
        : '';
    const patientInfo = `${age} / ${gender} ${bloodGroup}`;
    const patientId = patientDetails?.patientId || 'N/A';

    const visitsHTML = visits.map((visit, index) => {
        const header = visit.visitHeaderEntity;
        const exam = visit.examinationEntity;
        const cardio = visit.gynaecologyEntity; // Using gynaecologyEntity for complaints/history
        const prescriptions = visit.prescriptionDetailsEntities || [];
        const investigations = visit.investigationHistoryEntity || [];

        const diagnoses = visit.diagnosisEntityList?.map(d => d.diagnosisName).filter(Boolean).join(', ') || '-';
        const recordId = `#VISIT-${header?.visitId || '000'}`;

        // Seen By logic: use historical data if available, else fallback to current user, then default
        const seenBy = header?.doctorName || header?.seenBy || currentUserFullName || DEFAULT_DOCTOR_NAME;
        const doctorSignatureUrl = serverFileUrlSafe(header?.doctorSignature);

        // Complaints processing
        const complaintsContent = cardio?.presentComplaints
            ? cardio.presentComplaints.split('\n').filter(c => c.trim()).map(c => `<div>${c}</div>`).join('')
            : '<span class="text-gray-500 italic">-</span>';

        // Investigations split
        const labTestsRaw = investigations.filter(i => i.test).map(i => i.test).join(', ');
        const labTestsContent = labTestsRaw || '<span class="text-gray-500 italic">-</span>';

        const scansRaw = investigations.filter(i => i.scans).map(i => i.scans).join(', ');
        const scansContent = scansRaw || '<span class="text-gray-500 italic">-</span>';

        return `
        <div class="max-w-4xl mx-auto bg-white p-6 ${index > 0 ? 'mt-8 border-t-4 border-dashed border-gray-300 pt-8' : ''}">
            <!-- Header -->
            <div class="mb-3">
                <!-- Single Row Header -->
                <div class="grid grid-cols-12 gap-3 items-start mb-2">
                    <!-- Left: Logo and Visit Info -->
                    <div class="col-span-4">
                        ${getPrintLogoHTML(logoUrl)}
                        <div class="mt-2 text-[9px] text-black space-y-0.5">

                            <div><span class="font-bold">Consulted by:</span> ${seenBy}</div>
                            <div><span class="font-bold">Date:</span> ${formatDate(header?.visitDate)} <span class="font-bold ml-2">Time:</span> ${header?.visitTime ? dayjs(`2000-01-01T${header.visitTime}`).format('h:mm A') : '-'}</div>
                            <div><span class="font-bold">Mode:</span> ${header?.consultationMode || '-'}</div>
                        </div>
                    </div>

                    <!-- Center: Title & Contact -->
                    <div class="col-span-4 text-center">
                        <h1 class="text-base font-bold text-gray-900 uppercase tracking-tight">Gynaecological Visits</h1>
                        <div class="text-[9px] text-black mt-1">
                          
                        </div>
                    </div>

                    <!-- Right: Patient Information -->
                    <div class="col-span-4 text-right">
                        <div class="text-[8px] font-bold text-black uppercase tracking-wider mb-0.5">Patient Information</div>
                        <h2 class="text-sm font-bold text-black leading-tight mb-0.5">${patientName}</h2>
                        <div class="text-[9px] text-black space-y-0.5">
                            <div>${patientInfo}</div>
                          
                            <div>WNID: ${patientId}</div>
                            <div>Contact: +91 98765 43210</div>
                        </div>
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

            <!-- Diagnosis (New Table) -->
            <div class="mb-4">
                <div class="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-2">Diagnosis</div>
                <div class="border border-gray-200 rounded-md overflow-hidden">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="bg-gray-50 border-b border-gray-200">
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-1/4 border-r border-gray-200">Diagnosis</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-1/4 border-r border-gray-200">Origin</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-1/4 border-r border-gray-200">Treatment / Plan</th>
                                <th class="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase w-1/4">Advice</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-200 bg-white">
                            <!-- Empty for now as backend is not ready -->
                            <tr class="h-8">
                                <td class="px-3 py-1.5 border-r border-gray-200"></td>
                                <td class="px-3 py-1.5 border-r border-gray-200"></td>
                                <td class="px-3 py-1.5 border-r border-gray-200"></td>
                                <td class="px-3 py-1.5"></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Clinical Remarks -->
            <div class="mb-4">
                <div class="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-2">Clinical Remarks</div>
                <div class="border border-gray-200 rounded-md overflow-hidden p-3 bg-white">
                    <p class="text-xs text-gray-900">
                        ${header?.advice || '<span class="text-gray-500 italic">-</span>'}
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
                            ${prescriptions.length > 0 ? prescriptions.map(p => `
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
                                ${header?.followUpDate ? formatDate(header.followUpDate) : '-'}
                             </td>
                             <td class="bg-gray-50 px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase w-1/4 border-r border-gray-200">Mode</td>
                             <td class="px-3 py-1.5 text-xs font-medium text-gray-900 w-1/4">
                                ${formatFollowUpMode(header?.followUpMode)}
                             </td>
                        </tr>
                        <tr class="bg-gray-50 border-b border-gray-200">
                            <td colspan="4" class="px-3 py-1.5 text-[10px] font-bold text-gray-900 uppercase">Instructions</td>
                        </tr>
                        <tr>
                            <td colspan="4" class="px-3 py-1.5 text-xs text-gray-900">
                                ${header?.followUpInstruction || '-'}
                            </td>
                        </tr>
                    </table>
                </div>
            </div>

            <hr class="border-gray-800 mb-4">

            <!-- Footer -->
            <div class="flex justify-between items-end">
                <div class="text-[10px] text-black text-center font-bold">
                   Report Generated: ${printDateTime}<br>
                   ${HOSPITAL_NAME}<br>
                   ${HOSPITAL_ADDRESS}<br>
                
                </div>
                   <div class="col-span-4 text-center">

                        <div class="text-[9px] text-black mt-1">
                             Page ${index + 1} of ${visits.length}
                        </div>
                    </div>
                <div class="text-right">
              
                    <div class="mb-1 flex justify-end">
                        ${doctorSignatureUrl
                ? `<img src="${doctorSignatureUrl}" class="h-12 object-contain" alt="Dr Signature" />`
                : `<span class="text-3xl text-gray-400 italic" style="font-family: 'Brush Script MT', cursive; transform: rotate(-5deg);">${seenBy}</span>`
            }
                    </div>
                    <div class="text-right">
                        <div class="text-sm font-bold text-gray-900 border-t border-gray-300 pt-1 inline-block min-w-[120px]"> ${seenBy}</div>
                          <div class="text-[12px]  mt-0.5">MBBS, MD (OBG)</div>
                        <div class="text-[12px]  mt-0.5">Reg. No: KMC-12345</div>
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
