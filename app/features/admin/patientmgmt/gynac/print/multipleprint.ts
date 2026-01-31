import dayjs from "dayjs";
import type { VisitDetailsResponse, PatientDetails } from "../api/model-schema";

export function generateVisitPrintHTML(visits: VisitDetailsResponse[], patientDetails: PatientDetails | null, printDateTime: string, printDateFull: string, currentUserFullName: string) {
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


    // Format patient details
    const patientName = `${patientDetails?.salutation || ''} ${patientDetails?.name || 'Unknown'}`.trim();
    const age = patientDetails?.age ? `${patientDetails.age}y` : '';
    const gender = "Female"; // Gynac module implies Female
    const bloodGroup = patientDetails?.bloodGroup ? `| Blood: ${patientDetails.bloodGroup}${patientDetails.bloodRhFactor || ''}` : '';
    const patientInfo = `${age} / ${gender} ${bloodGroup}`;
    const dob = patientDetails?.dob ? formatDate(patientDetails.dob) : '-';
    // const mrn = patientDetails?.hospitalNo || '-';
    // const phone = patientDetails?.phone || '-';

    const visitsHTML = visits.map((visit, index) => {
        const header = visit.visitHeaderEntity;
        const exam = visit.examinationEntity;
        const cardio = visit.gynaecologyEntity; // Using gynaecologyEntity for complaints/history
        const prescriptions = visit.prescriptionDetailsEntities || [];
        const investigations = visit.investigationHistoryEntity || [];

        const recordId = `#VISIT-${header?.visitId || '000'}`;

        // Seen By logic: use historical data if available, else fallback to current user
        const seenBy = header?.doctorName || header?.seenBy || currentUserFullName || '-';

        // Complaints processing
        const complaintsList = cardio?.presentComplaints
            ? cardio.presentComplaints.split('\n').filter(c => c.trim()).map(c => `<li>${c}</li>`).join('')
            : '<li>-</li>';

        // Investigations split
        const labTests = investigations.filter(i => i.test).map(i => i.test).join(', ') || "-";
        const scans = investigations.filter(i => i.scans).map(i => i.scans).join(', ') || "-";

        return `
        <div class="max-w-4xl mx-auto bg-white p-8 ${index > 0 ? 'page-break mt-10' : ''}">
            <!-- Header -->
            <div class="flex justify-between items-start mb-8">
                <div>
                    <h1 class="text-2xl font-bold text-gray-900 uppercase tracking-tight">Gynaecology Visit Summary</h1>
                    <div class="text-xs text-gray-500 mt-1">Record ID: ${recordId}</div>
                    <div class="text-xs text-gray-500">Report Generated: ${printDateTime}</div>
                </div>
                <div class="text-right">
                    <div class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Patient Information</div>
                    <h2 class="text-xl font-bold text-gray-900">${patientName}</h2>
                    <div class="text-sm text-gray-600">${patientInfo}</div>
                    <div class="text-xs text-gray-500 mt-1">DOB: ${dob}</div>
                </div>
            </div>

            <hr class="border-gray-200 mb-8">

            <!-- Visit Details Grid -->
            <div class="mb-8">
                <div class="text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">Visit Details</div>
                <div class="border border-gray-200 rounded-lg overflow-hidden">
                    <div class="grid grid-cols-4 divide-x divide-gray-200 bg-gray-50 border-b border-gray-200">
                        <div class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase">Visit Number</div>
                        <div class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase">Visit Date</div>
                        <div class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase">Visit Mode</div>
                        <div class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase">Seen By</div>
                    </div>
                    <div class="grid grid-cols-4 divide-x divide-gray-200 bg-white">
                        <div class="px-4 py-3 text-sm font-medium text-gray-900">#${header?.visitId || '-'}</div>
                        <div class="px-4 py-3 text-sm font-medium text-gray-900">${formatDate(header?.visitDate)}</div>
                        <div class="px-4 py-3 text-sm font-medium text-gray-900">${header?.consultationMode || 'In-Person'}</div>
                        <div class="px-4 py-3 text-sm font-medium text-gray-900">${seenBy}</div>
                    </div>
                </div>
            </div>

            <!-- Complaints & Remarks -->
            <div class="grid grid-cols-2 gap-8 mb-8">
                <div>
                    <div class="text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">Complaints</div>
                    <ul class="list-disc list-inside text-sm text-gray-700 space-y-1">
                        ${complaintsList}
                    </ul>
                </div>
                <div>
                    <div class="text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">Remarks</div>
                    <div class="text-sm text-gray-600 italic leading-relaxed">
                        "${header?.advice || '-'}"
                    </div>
                </div>
            </div>

            <hr class="border-gray-200 mb-8">

            <!-- Investigations -->
            <div class="grid grid-cols-2 gap-8 mb-8">
                <div>
                    <div class="text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">Lab Tests</div>
                    <div class="text-sm text-gray-900 font-medium">${labTests}</div>
                </div>
                <div>
                    <div class="text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">Scans</div>
                    <div class="text-sm text-gray-900 font-medium">${scans}</div>
                </div>
            </div>

            <hr class="border-gray-200 mb-8">

            <!-- Prescriptions -->
            <div class="mb-8">
                <div class="text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">Prescriptions</div>
                <div class="border border-gray-200 rounded-lg overflow-hidden">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="bg-gray-50 border-b border-gray-200">
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase w-1/4">Medicine Name</th>
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase w-20">Dose</th>
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase w-24">Timing</th>
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase w-24">Frequency</th>
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase w-20">Duration</th>
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase">Instructions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-200 bg-white">
                            ${prescriptions.length > 0 ? prescriptions.map(p => `
                                <tr>
                                    <td class="px-4 py-3">
                                        <div class="text-sm font-bold text-gray-900">${p.medName || '-'}</div>
                                    </td>
                                    <td class="px-4 py-3 text-sm text-gray-700">${p.dose || '-'}</td>
                                    <td class="px-4 py-3 text-sm text-gray-700">${formatTiming(p.medIntakeTiming)}</td>
                                    <td class="px-4 py-3 text-sm text-gray-700 font-mono text-xs">${p.frequency || '-'}</td>
                                    <td class="px-4 py-3 text-sm text-gray-700">${p.duration || '-'}</td>
                                    <td class="px-4 py-3 text-sm text-gray-500">${p.instructions || '-'}</td>
                                </tr>
                            `).join('') : `
                                <tr>
                                    <td colspan="6" class="px-4 py-8 text-center text-sm text-gray-500">No prescriptions recorded for this visit.</td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
            </div>

            <hr class="border-gray-200 mb-8">

            <!-- Follow-up -->
            <div class="mb-12">
                <div class="text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">Follow-up Plan</div>
                <div class="border border-gray-200 rounded-lg overflow-hidden">
                    <table class="w-full text-left">
                        <thead>
                            <tr class="bg-gray-50 border-b border-gray-200">
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase w-48">Recommended Date</th>
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase w-48">Mode</th>
                                <th class="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase">Instructions</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white">
                            <tr>
                                <td class="px-4 py-3 text-sm font-medium text-gray-900">
                                    ${header?.followUpDate ? formatDate(header.followUpDate) : '-'}
                                </td>
                                <td class="px-4 py-3 text-sm font-medium text-gray-900">
                                    ${formatFollowUpMode(header?.followUpMode)}
                                </td>
                                <td class="px-4 py-3 text-sm text-gray-600">
                                    ${header?.followUpInstruction || '-'}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <hr class="border-gray-800 mb-6">

            <!-- Footer -->
            <div class="flex justify-between items-end">
                <div class="text-[10px] text-gray-400">
                    CITY HEALTH HOSPITAL | 123 HEALTHCARE AVE, METRO CITY<br>
                    DIGITAL REPORT ID: ${recordId.replace('#', '')}
                </div>
                <div class="text-right">
                    <div class="text-sm font-bold text-gray-900">${seenBy}</div>
                    <div class="text-[10px] text-gray-500">Senior Consultant Physician, MD</div>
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
                <title>Medical Summary Report - ${printDateFull}</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <style>
                    @page { margin: 0; size: A4; }
                    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background-color: #f3f4f6; }
                    @media print { 
                        body { background-color: white; }
                        .page-break { page-break-before: always; } 
                        .max-w-4xl { max-width: none; width: 100%; box-shadow: none; border: none; padding: 4rem 3rem !important; }
                    }
                </style>
            </head>
            <body class="py-10">
                ${visitsHTML}
            </body>
        </html>
    `;
}
