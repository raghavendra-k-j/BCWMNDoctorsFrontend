import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
// import FileSaver from 'file-saver';
// const { saveAs } = FileSaver;
type VisitListStoreProps = {
    navigate: NavigateFunction;
}

export interface VisitItem {
    id: number;
    visit_type: string;
    visit_date: string;
    weight: number;
    bp: string;
    gest_age_weeks: number;
    gest_age_days: number;
    complaints: string;
    risks: string;
    seen_by: string;
    next_visit: string;
    pulse?: number;
    sfh?: string;
    pp?: string;
    fh?: string;
    presentation?: string;
    fetal_heart?: string;
    plan_of_management?: string;
    doctor_notes?: string;
    tests?: string;
    scans?: string;
    prescriptions?: string;
    amount_to_collect?: number;
}

export class VisitListStore {
  applyFilters() {
    throw new Error("Method not implemented.");
  }
    navigate: NavigateFunction;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    appointmentsState: DataState<VisitItem[]> = DataState.init();
    showAncAdd: boolean = false;
    editData: VisitItem | null = null;
    selectedItems: Set<number> = new Set();
    filterVisitType: string = '';
    filterDateFrom: string = '';
    filterDateTo: string = '';
    filterSeenBy: string = '';
    isWomanActive: boolean = true;
    

    // Print view feature
    showPrintView: boolean = false;
    printData: VisitItem[] = [];

    private debouncedLoadAppointments: () => void;

    constructor({ navigate }: VisitListStoreProps) {
        this.navigate = navigate;
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            appointmentsState: observable.ref,
            showAncAdd: observable,
            editData: observable,
            filterVisitType: observable,
            filterDateFrom: observable,
            filterDateTo: observable,
            filterSeenBy: observable,
            selectedItems: observable,
            isWomanActive: observable,
            showPrintView: observable,
            printData: observable,
        
            // actions
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            setShowAncAdd: action,
            openAncAdd: action,
            closeAncAdd: action,
            navigateToEditVisit: action,
            setFilterVisitType: action,
            setFilterDateRange: action,
            setFilterSeenBy: action,
            clearFilters: action,
            toggleItemSelection: action,
            selectAllItems: action,
            clearSelection: action,
            openPrintView: action,
            closePrintView: action,
        });
        
        this.debouncedLoadAppointments = debounce({ callback: () => this.loadAppointments() });
        this.loadAppointments();
    }

    
    // Computed getters
    get appointments(): VisitItem[] {
        return this.appointmentsState.value || [];
    }

    get filteredAppointments(): VisitItem[] {
        if (!this.appointmentsState.isLoaded) return [];

        const term = this.searchQuery.toLowerCase();
        return this.appointments.filter((item) => {
           
      // Search by Visit Date or Doctor
const searchTerm = term?.trim().replace(/\s+/g, "").toLowerCase() ?? "";

// Prepare visit_date formats
const d = new Date(item.visit_date);
const y = d.getFullYear();
const m = String(d.getMonth() + 1).padStart(2, "0");
const day = String(d.getDate()).padStart(2, "0");

const date1 = `${y}-${m}-${day}`.replace(/\s+/g, "").toLowerCase(); // 2025-10-29
const date2 = `${day}/${m}/${y}`.replace(/\s+/g, "").toLowerCase(); // 29/10/2025
const date3 = `${day}-${m}-${y}`.replace(/\s+/g, "").toLowerCase(); // 29-10-2025

const seenBy = item.seen_by?.replace(/\s+/g, "").toLowerCase() ?? "";

// Final Search Match
const matchesSearch =
  !searchTerm ||
  date1.includes(searchTerm) ||
  date2.includes(searchTerm) ||
  date3.includes(searchTerm) ||
  seenBy.includes(searchTerm);


 

            // Filter by Visit Type
        
            const matchesVisitType =
  !this.filterVisitType ||
  item.visit_type.toLowerCase().replace(/\s+/g, "_") ===
    this.filterVisitType.toLowerCase();

            // Filter by Date Range
           
            const matchesDateRange =
  (!this.filterDateFrom || new Date(item.visit_date) >= new Date(this.filterDateFrom)) &&
  (!this.filterDateTo || new Date(item.visit_date) <= new Date(this.filterDateTo));


            // Filter by Seen By

            const matchesSeenBy =
  !this.filterSeenBy ||
  item.seen_by
    .toLowerCase()        // make lowercase
    .replace(/\./g, "")   // remove dots like "Dr."
    .replace(/\s+/g, "_") // replace spaces with underscores
    === this.filterSeenBy.toLowerCase();

            return matchesSearch && matchesVisitType && matchesDateRange && matchesSeenBy;
        });
    }

    get paginatedAppointments(): VisitItem[] {
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        return this.filteredAppointments.slice(startIndex, endIndex);
    }

    get totalItems(): number {
        return this.filteredAppointments.length;
    }

    get selectedItemsArray(): VisitItem[] {
        return this.appointments.filter((item) => this.selectedItems.has(item.id));
    }

    // Pagination and search
    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
         this.loadAppointments(); 
    }

    changePage(page: number) {
        this.currentPage = page;
          this.loadAppointments(); // ✅ add this
    }

    // ANC Add/Edit
    setShowAncAdd(show: boolean) {
        this.showAncAdd = show;
    }

    async openAncAdd() {
        this.editData = null;
        this.showAncAdd = true;
        this.loadAppointments();
        
    }

    closeAncAdd() {
        this.editData = null;
        this.showAncAdd = false;
    }

    navigateToEditVisit(id: number) {
        const visit = this.appointments.find((v) => v.id === id);
        if (visit) {
            this.editData = visit;
            this.showAncAdd = true;
        }
    }

    // Filters
    setFilterVisitType(visitType: string) {
        this.filterVisitType = visitType;
        this.currentPage = 1;
    }

    setFilterDateRange(from: string, to: string) {
        this.filterDateFrom = from;
        this.filterDateTo = to;
        this.currentPage = 1;
    }

    setFilterSeenBy(seenBy: string) {
        this.filterSeenBy = seenBy;
        this.currentPage = 1;
    }

    clearFilters() {
        this.filterVisitType = '';
        this.filterDateFrom = '';
        this.filterDateTo = '';
        this.filterSeenBy = '';
        this.currentPage = 1;
    }

    // Selection
    toggleItemSelection(id: number) {
        if (this.selectedItems.has(id)) {
            this.selectedItems.delete(id);
        } else {
            this.selectedItems.add(id);
        }
    }

    selectAllItems() {
        this.paginatedAppointments.forEach((item) => this.selectedItems.add(item.id));
    }

    clearSelection() {
        this.selectedItems.clear();
    }

    // Print functionality
    openPrintView() {
        this.printData = this.selectedItemsArray.length > 0
            ? this.selectedItemsArray
            : this.appointments; // fallback: print all if none selected
        this.showPrintView = true;
    }

    closePrintView() {
        this.showPrintView = false;
        this.printData = [];
    }

  // print
// print
// print
// printSingleVisit(id: number) {
//     const visit = this.appointments.find((item) => item.id === id);
//     if (!visit) return;

//     console.log("Printing single visit:", visit);

//     const printWindow = window.open('', '_blank');
//     if (!printWindow) return;

//     // Format date properly
//     const formatDate = (date: any): string => {
//         if (!date) return '';
//         const d = new Date(date);
//         return d.toLocaleDateString('en-US', { 
//             day: 'numeric',
//             month: 'short', 
//             year: 'numeric'
//         });
//     };

//     // Format field names from camelCase to readable
//     const formatFieldName = (key: string): string => {
//         return key
//             .replace(/([A-Z])/g, ' $1')
//             .replace(/^./, str => str.toUpperCase())
//             .trim();
//     };

//     // Format value
//     const formatValue = (key: string, value: any): string => {
//         if (value === null || value === undefined || value === '') {
//             return '';
//         }
//         if (key.toLowerCase().includes('date') || key.toLowerCase().includes('time')) {
//             return formatDate(value);
//         }
//         return String(value);
//     };

//     // Categorize fields
//     const categorizeFields = (data: any) => {
//         const categories: { [key: string]: { [key: string]: any } } = {
//             'Patient Information': {},
//             'Appointment Details': {},
//             'Medical Information': {},
//             'Contact Information': {},
//             'Additional Details': {}
//         };

//         // Define keywords for categorization
//         const patientKeywords = ['patient', 'name', 'age', 'dob', 'birth', 'gender', 'mrn', 'id'];
//         const appointmentKeywords = ['appointment', 'visit', 'date', 'time', 'status', 'type', 'duration', 'schedule'];
//         const medicalKeywords = ['diagnosis', 'symptom', 'treatment', 'medication', 'allergy', 'condition', 'blood', 'pressure', 'temperature', 'weight', 'height', 'bmi', 'notes', 'complaint', 'history'];
//         const contactKeywords = ['phone', 'email', 'address', 'contact', 'emergency'];

//         Object.entries(data).forEach(([key, value]) => {
//             const lowerKey = key.toLowerCase();
            
//             if (patientKeywords.some(keyword => lowerKey.includes(keyword))) {
//                 categories['Patient Information'][key] = value;
//             } else if (appointmentKeywords.some(keyword => lowerKey.includes(keyword))) {
//                 categories['Appointment Details'][key] = value;
//             } else if (medicalKeywords.some(keyword => lowerKey.includes(keyword))) {
//                 categories['Medical Information'][key] = value;
//             } else if (contactKeywords.some(keyword => lowerKey.includes(keyword))) {
//                 categories['Contact Information'][key] = value;
//             } else {
//                 categories['Additional Details'][key] = value;
//             }
//         });

//         // Remove empty categories
//         Object.keys(categories).forEach(key => {
//             if (Object.keys(categories[key]).length === 0) {
//                 delete categories[key];
//             }
//         });

//         return categories;
//     };

//     const categorizedData = categorizeFields(visit);

//     // Get current date and time
//     const now = new Date();
//     const printDateTime = now.toLocaleDateString('en-US', { 
//         month: '2-digit',
//         day: '2-digit',
//         year: '2-digit'
//     }) + ', ' + now.toLocaleTimeString('en-US', { 
//         hour: 'numeric',
//         minute: '2-digit',
//         hour12: true 
//     });

//     const printDateFull = now.toLocaleDateString('en-US', { 
//         month: '2-digit',
//         day: '2-digit',
//         year: 'numeric'
//     });

//     const htmlContent = `
//         <!DOCTYPE html>
//         <html>
//             <head>
//                 <meta charset="UTF-8">
//                 <title>Medical Report - Prenatal Visit</title>
//                 <style>
//                     * {
//                         margin: 0;
//                         padding: 0;
//                         box-sizing: border-box;
//                     }
                    
//                     @page {
//                         margin: 15mm;
//                         size: A4;
//                     }
                    
//                     body {
//                         font-family: 'Segoe UI', Arial, sans-serif;
//                         padding: 20px;
//                         background: white;
//                         color: #333;
//                         font-size: 12px;
//                     }
                    
//                     .document {
//                         max-width: 900px;
//                         margin: 0 auto;
//                         background: white;
//                     }
                    
//                     .header {
//                         background: linear-gradient(135deg, #4a7ba7 0%, #2d5a7b 100%);
//                         padding: 30px 40px;
//                         display: flex;
//                         justify-content: space-between;
//                         align-items: center;
//                         margin-bottom: 0;
//                     }
                    
//                     .header h1 {
//                         color: white;
//                         font-size: 42px;
//                         font-weight: 300;
//                         letter-spacing: 3px;
//                     }
                    
//                     .header .logo {
//                         color: white;
//                         font-size: 11px;
//                         text-align: right;
//                         font-weight: 600;
//                         line-height: 1.6;
//                         opacity: 0.95;
//                     }
                    
//                     .section-header {
//                         background: #f9a825;
//                         padding: 12px 40px;
//                         font-weight: 600;
//                         font-size: 12px;
//                         text-transform: uppercase;
//                         letter-spacing: 1px;
//                         color: #333;
//                         margin-top: 0;
//                     }
                    
//                     .section-content {
//                         padding: 30px 40px;
//                         background: #fafafa;
//                     }
                    
//                     .data-grid {
//                         display: grid;
//                         grid-template-columns: repeat(2, 1fr);
//                         gap: 30px;
//                     }
                    
//                     .data-item {
//                         display: flex;
//                         flex-direction: column;
//                     }
                    
//                     .data-item label {
//                         font-weight: 600;
//                         margin-bottom: 8px;
//                         color: #333;
//                         font-size: 12px;
//                     }
                    
//                     .data-item .value {
//                         border: 2px solid #f9a825;
//                         border-radius: 4px;
//                         padding: 10px 12px;
//                         background: white;
//                         color: #555;
//                         min-height: 38px;
//                         font-size: 12px;
//                     }
                    
//                     .signature-section {
//                         display: flex;
//                         gap: 40px;
//                         margin-top: 40px;
//                         padding-top: 40px;
//                         border-top: 1px solid #ddd;
//                     }
                    
//                     .signature-box {
//                         flex: 1;
//                         text-align: center;
//                     }
                    
//                     .signature-line {
//                         border-bottom: 2px solid #333;
//                         margin-bottom: 10px;
//                         height: 60px;
//                     }
                    
//                     .signature-label {
//                         font-size: 11px;
//                         color: #666;
//                         font-weight: 600;
//                     }
                    
//                     .footer {
//                         text-align: center;
//                         padding: 20px;
//                         font-size: 10px;
//                         color: #999;
//                         margin-top: 20px;
//                     }
                    
//                     @media print {
//                         body {
//                             padding: 0;
//                         }
                        
//                         .document {
//                             max-width: 100%;
//                         }
//                     }
//                 </style>
//             </head>
//             <body>
//                 <div class="document">
//                     <!-- Header -->
//                     <div class="header">
//                         <h1>MEDICAL FORM</h1>
//                         <div class="logo">
//                             MEDICAL CENTER<br>
//                             HEALTHCARE
//                         </div>
//                     </div>
                    
//                     ${Object.entries(categorizedData)
//                         .map(([category, fields]) => `
//                             <!-- ${category} Section -->
//                             <div class="section-header">${category.toUpperCase()}</div>
//                             <div class="section-content">
//                                 <div class="data-grid">
//                                     ${Object.entries(fields)
//                                         .map(([key, value]) => {
//                                             const formattedValue = formatValue(key, value);
//                                             return `
//                                                 <div class="data-item">
//                                                     <label>${formatFieldName(key)}</label>
//                                                     <div class="value">${formattedValue}</div>
//                                                 </div>
//                                             `;
//                                         })
//                                         .join('')}
//                                 </div>
                                
//                                 ${category === Object.keys(categorizedData)[Object.keys(categorizedData).length - 1] ? `
//                                     <!-- Signature Section -->
//                                     <div class="signature-section">
//                                         <div class="signature-box">
//                                             <div class="signature-line"></div>
//                                             <div class="signature-label">Doctor's Signature</div>
//                                         </div>
//                                         <div class="signature-box">
//                                             <div class="signature-line"></div>
//                                             <div class="signature-label">Patient Signature</div>
//                                         </div>
//                                     </div>
//                                 ` : ''}
//                             </div>
//                         `)
//                         .join('')}
                    
//                     <div class="footer">
//                         Confidential Medical Record — Printed on: ${printDateFull} at ${printDateTime}
//                     </div>
//                 </div>
//             </body>
//         </html>
//     `;

//     printWindow.document.write(htmlContent);
//     printWindow.document.close();
//     printWindow.focus();
    
//     setTimeout(() => {
//         printWindow.print();
//     }, 300);
// }
// print
printSingleVisit(id: number) {
    const visit = this.appointments.find((item) => item.id === id);
    if (!visit) return;

    console.log("Printing single visit:", visit);

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    // Format date properly
    const formatDate = (date: any): string => {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { 
            day: 'numeric',
            month: 'short', 
            year: 'numeric'
        });
    };

    // Format field names from camelCase to readable
    const formatFieldName = (key: string): string => {
        return key
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .trim();
    };

    // Format value
    const formatValue = (key: string, value: any): string => {
        if (value === null || value === undefined || value === '') {
            return '';
        }
        if (key.toLowerCase().includes('date') || key.toLowerCase().includes('time')) {
            return formatDate(value);
        }
        return String(value);
    };

    // Organize fields into structured sections
    const organizeFields = (data: any) => {
        const sections = [
            {
                title: 'Visit Details',
                subsections: [
                    {
                        title: '',
                        fields: ['visitType', 'visitDate', 'seenBy', 'appointmentId', 'status']
                    }
                ]
            },
            {
                title: 'Vitals',
                subsections: [
                    {
                        title: '',
                        fields: ['weight', 'bpSystolic', 'bpDiastolic', 'pulse', 'gestAgeWeeks', 'gestAgeDays', 'sfh', 'temperature', 'height', 'bmi']
                    }
                ]
            },
            {
                title: 'Clinical Findings & Management',
                subsections: [
                    {
                        title: '',
                        fields: ['presentation', 'fetalHeart', 'complaints', 'risks', 'planOfManagement', 'doctorNotes', 'diagnosis', 'findings']
                    }
                ]
            },
            {
                title: 'Investigations & Prescriptions',
                subsections: [
                    {
                        title: '',
                        fields: ['tests', 'scans', 'prescriptions', 'labResults', 'investigations']
                    }
                ]
            },
            {
                title: 'Follow-up & Billing',
                subsections: [
                    {
                        title: '',
                        fields: ['nextVisitDate', 'amountToCollect', 'paymentStatus', 'followUpInstructions']
                    }
                ]
            }
        ];

        // Collect fields that match each section
        const organizedData: any = {};
        sections.forEach(section => {
            organizedData[section.title] = {};
            section.subsections.forEach(subsection => {
                organizedData[section.title][subsection.title || 'main'] = {};
                subsection.fields.forEach(fieldKey => {
                    if (data.hasOwnProperty(fieldKey)) {
                        organizedData[section.title][subsection.title || 'main'][fieldKey] = data[fieldKey];
                    }
                });
            });
        });

        // Add any remaining fields to "Additional Information"
        const usedKeys = sections.flatMap(s => s.subsections.flatMap(sub => sub.fields));
        const remainingFields: any = {};
        Object.keys(data).forEach(key => {
            if (!usedKeys.includes(key)) {
                remainingFields[key] = data[key];
            }
        });
        
        if (Object.keys(remainingFields).length > 0) {
            organizedData['Additional Information'] = { 'main': remainingFields };
        }

        return organizedData;
    };

    const organizedData = organizeFields(visit);

    // Get current date and time
    const now = new Date();
    const printDateTime = now.toLocaleDateString('en-US', { 
        month: '2-digit',
        day: '2-digit',
        year: '2-digit'
    }) + ', ' + now.toLocaleTimeString('en-US', { 
        hour: 'numeric',
        minute: '2-digit',
        hour12: true 
    });

    const printDateFull = now.toLocaleDateString('en-US', { 
        month: '2-digit',
        day: '2-digit',
        year: 'numeric'
    });

    const htmlContent = `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <title>Medical Report - Prenatal Visit</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    
                    @page {
                        margin: 15mm;
                        size: A4;
                    }
                    
                    body {
                        font-family: 'Segoe UI', Arial, sans-serif;
                        padding: 20px;
                        background: white;
                        color: #333;
                        font-size: 12px;
                    }
                    
                    .document {
                        max-width: 900px;
                        margin: 0 auto;
                        background: white;
                    }
                    
                    .header {
                        background: linear-gradient(135deg, #4a7ba7 0%, #2d5a7b 100%);
                        padding: 30px 40px;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 0;
                    }
                    
                    .header h1 {
                        color: white;
                        font-size: 42px;
                        font-weight: 300;
                        letter-spacing: 3px;
                    }
                    
                    .header .logo {
                        color: white;
                        font-size: 11px;
                        text-align: right;
                        font-weight: 600;
                        line-height: 1.6;
                        opacity: 0.95;
                    }
                    
                    .section-header {
                        background: #f9a825;
                        padding: 12px 40px;
                        font-weight: 600;
                        font-size: 12px;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                        color: #333;
                        margin-top: 0;
                    }
                    
                    .section-content {
                        padding: 30px 40px;
                        background: #fafafa;
                    }
                    
                    .subsection-title {
                        font-size: 14px;
                        font-weight: 600;
                        color: #333;
                        margin-bottom: 20px;
                        padding-bottom: 8px;
                        border-bottom: 2px solid #e0e0e0;
                    }
                    
                    .data-grid {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 25px;
                        margin-bottom: 20px;
                    }
                    
                    .data-item {
                        display: flex;
                        flex-direction: column;
                    }
                    
                    .data-item.full-width {
                        grid-column: 1 / -1;
                    }
                    
                    .data-item.half-width {
                        grid-column: span 2;
                    }
                    
                    .data-item label {
                        font-weight: 600;
                        margin-bottom: 8px;
                        color: #333;
                        font-size: 11px;
                    }
                    
                    .data-item .value {
                        border: 2px solid #f9a825;
                        border-radius: 4px;
                        padding: 10px 12px;
                        background: white;
                        color: #555;
                        min-height: 38px;
                        font-size: 12px;
                    }
                    
                    .data-item .value.textarea {
                        min-height: 80px;
                        white-space: pre-wrap;
                    }
                    
                    .signature-section {
                        display: flex;
                        gap: 40px;
                        margin-top: 40px;
                        padding-top: 40px;
                        border-top: 1px solid #ddd;
                    }
                    
                    .signature-box {
                        flex: 1;
                        text-align: center;
                    }
                    
                    .signature-line {
                        border-bottom: 2px solid #333;
                        margin-bottom: 10px;
                        height: 60px;
                    }
                    
                    .signature-label {
                        font-size: 11px;
                        color: #666;
                        font-weight: 600;
                    }
                    
                    .footer {
                        text-align: center;
                        padding: 20px;
                        font-size: 10px;
                        color: #999;
                        margin-top: 20px;
                    }
                    
                    @media print {
                        body {
                            padding: 0;
                        }
                        
                        .document {
                            max-width: 100%;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="document">
                    <!-- Header -->
                    <div class="header">
                        <h1>MEDICAL FORM</h1>
                        <div class="logo">
                            MEDICAL CENTER<br>
                            HEALTHCARE
                        </div>
                    </div>
                    
                    ${Object.entries(organizedData)
                        .map(([sectionTitle, subsections]: [string, any]) => {
                            const hasContent = Object.values(subsections).some((fields: any) => Object.keys(fields).length > 0);
                            if (!hasContent) return '';
                            
                            return `
                                <!-- ${sectionTitle} Section -->
                                <div class="section-header">${sectionTitle.toUpperCase()}</div>
                                <div class="section-content">
                                    ${Object.entries(subsections)
                                        .map(([subsectionTitle, fields]: [string, any]) => {
                                            if (Object.keys(fields).length === 0) return '';
                                            
                                            return `
                                                ${subsectionTitle !== 'main' ? `<div class="subsection-title">${subsectionTitle}</div>` : ''}
                                                <div class="data-grid">
                                                    ${Object.entries(fields)
                                                        .map(([key, value]: [string, any]) => {
                                                            const formattedValue = formatValue(key, value);
                                                            const isTextArea = ['complaints', 'risks', 'planOfManagement', 'doctorNotes', 'tests', 'scans', 'prescriptions', 'diagnosis', 'findings', 'followUpInstructions'].includes(key);
                                                            const widthClass = isTextArea ? 'full-width' : '';
                                                            
                                                            return `
                                                                <div class="data-item ${widthClass}">
                                                                    <label>${formatFieldName(key)}</label>
                                                                    <div class="value ${isTextArea ? 'textarea' : ''}">${formattedValue}</div>
                                                                </div>
                                                            `;
                                                        })
                                                        .join('')}
                                                </div>
                                            `;
                                        })
                                        .join('')}
                                </div>
                            `;
                        })
                        .join('')}
                    
                    <!-- Signature Section -->
                    <div class="section-content">
                        <div class="signature-section">
                            <div class="signature-box">
                                <div class="signature-line"></div>
                                <div class="signature-label">Doctor's Signature</div>
                            </div>
                            <div class="signature-box">
                                <div class="signature-line"></div>
                                <div class="signature-label">Patient Signature</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="footer">
                        Confidential Medical Record — Printed on: ${printDateFull} at ${printDateTime}
                    </div>
                </div>
            </body>
        </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
    }, 300);
}
    
   printSelectedVisits() {
        const visits = this.selectedItemsArray;
        console.log("Printing selected visits:", visits);
        window.print();
    }




    // Load appointments data
    async loadAppointments() {
        try {
            runInAction(() => {
                this.appointmentsState = DataState.loading();
            });

            // Mock data
            const mockData: VisitItem[] = [
                {
                    id: 1,
                    visit_type: "First Trimester",
                    visit_date: "2025-01-13",
                    weight: 52.5,
                    bp: "120/80",
                    gest_age_weeks: 12,
                    gest_age_days: 3,
                    complaints: "Nausea and fatigue",
                    risks: "None identified",
                    seen_by: "Dr. Sarah Johnson",
                    next_visit: "2025-02-15",
                    pulse: 72,
                    sfh: "12.5",
                    presentation: "Cephalic",
                    fetal_heart: "140 bpm",
                    plan_of_management: "Continue prenatal vitamins",
                    doctor_notes: "Patient doing well",
                    tests: "CBC, Blood sugar",
                    scans: "First trimester scan",
                    prescriptions: "Folic acid, Iron",
                    amount_to_collect: 500,
                },
                {
                    id: 2,
                    visit_type: "Second Trimester",
                    visit_date: "2025-02-15",
                    weight: 55.0,
                    bp: "118/78",
                    gest_age_weeks: 16,
                    gest_age_days: 2,
                    complaints: "Back pain",
                    risks: "Mild anemia",
                    seen_by: "Dr. Michael Chen",
                    next_visit: "2025-03-15",
                    pulse: 75,
                    sfh: "16.0",
                    presentation: "Cephalic",
                    fetal_heart: "145 bpm",
                    plan_of_management: "Increase iron supplements",
                    doctor_notes: "Monitor hemoglobin levels",
                    tests: "Hb, Iron studies",
                    scans: "Anomaly scan",
                    prescriptions: "Iron, Calcium",
                    amount_to_collect: 600,
                },
            
            ];

            await new Promise((resolve) => setTimeout(resolve, 500));

            runInAction(() => {
                this.appointmentsState = DataState.data(mockData);
            });
        } catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.appointmentsState = DataState.error(appError);
            });
        }
    }
}