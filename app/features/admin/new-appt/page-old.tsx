// import React, { useState } from 'react';
// import { CalendarPlus, Search, User, X, ChevronRight, Check, Clock, Share2, Link2, AlertCircle, CheckCircle } from 'lucide-react';
// import { AdminScrollableContainer } from '@/features/shared/components/admin-containers/admin-scrollable-container';

// // Types
// interface Patient {
//     id: string;
//     name: string;
//     phone: string;
//     email: string;
// }

// interface Doctor {
//     id: string;
//     name: string;
//     specialty: string;
//     slots: string[];
// }

// interface AppointmentData {
//     patient: Patient | null;
//     date: string;
//     doctor: Doctor | null;
//     selectedSlot: string;
//     consultationType: string;
//     reason: string;
// }

// type BookingStep = 'patient' | 'doctor' | 'consultation' | 'review';

// // Mock Data
// const mockPatients: Patient[] = [
//     { id: '1', name: 'John Doe', phone: '9876543210', email: 'john@example.com' },
//     { id: '2', name: 'Jane Smith', phone: '9876543211', email: 'jane@example.com' },
//     { id: '3', name: 'Robert Johnson', phone: '9876543212', email: 'robert@example.com' },
//     { id: '4', name: 'Emily Williams', phone: '9876543213', email: 'emily@example.com' },
// ];

// const mockDoctors: Doctor[] = [
//     { id: '1', name: 'Dr. Sarah Wilson', specialty: 'Cardiologist', slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM'] },
//     { id: '2', name: 'Dr. Michael Brown', specialty: 'Orthopedic', slots: ['09:30 AM', '11:30 AM', '03:00 PM', '04:00 PM'] },
//     { id: '3', name: 'Dr. Emily Davis', specialty: 'General Physician', slots: ['10:00 AM', '12:00 PM', '02:30 PM', '05:00 PM'] },
//     { id: '4', name: 'Dr. James Miller', specialty: 'Dermatologist', slots: ['09:00 AM', '10:30 AM', '01:00 PM', '04:30 PM'] },
// ];

// export default function AppointmentScheduler() {
//     const [currentScreen, setCurrentScreen] = useState<'booking' | 'draft'>('booking');
//     const [currentStep, setCurrentStep] = useState<BookingStep>('patient');
//     const [showPatientSearch, setShowPatientSearch] = useState(false);
//     const [showNewPatientForm, setShowNewPatientForm] = useState(false);
//     const [searchQuery, setSearchQuery] = useState('');
//     const [draftId, setDraftId] = useState('');

//     const [appointmentData, setAppointmentData] = useState<AppointmentData>({
//         patient: null,
//         date: new Date().toISOString().split('T')[0],
//         doctor: null,
//         selectedSlot: '',
//         consultationType: 'gynecology',
//         reason: '',
//     });

//     const filteredPatients = mockPatients.filter(p =>
//         p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         p.phone.includes(searchQuery)
//     );

//     // Step validation
//     const isPatientStep = appointmentData.patient && appointmentData.date;
//     const isDoctorStep = isPatientStep && appointmentData.doctor && appointmentData.selectedSlot;
//     const isConsultationStep = isDoctorStep && appointmentData.consultationType && appointmentData.reason;

//     const handleNextStep = () => {
//         if (currentStep === 'patient' && isPatientStep) {
//             setCurrentStep('doctor');
//         } else if (currentStep === 'doctor' && isDoctorStep) {
//             setCurrentStep('consultation');
//         } else if (currentStep === 'consultation' && isConsultationStep) {
//             setCurrentStep('review');
//         }
//     };

//     const handlePrevStep = () => {
//         if (currentStep === 'doctor') setCurrentStep('patient');
//         else if (currentStep === 'consultation') setCurrentStep('doctor');
//         else if (currentStep === 'review') setCurrentStep('consultation');
//     };

//     const handleCreateDraft = () => {
//         const id = 'DRAFT-' + Math.floor(Math.random() * 100000);
//         setDraftId(id);
//         setCurrentScreen('draft');
//     };

//     const paymentLink = `https://hospital.com/pay/${draftId}`;

//     const StepIndicator = () => (
//         <div className="flex items-center gap-2">
//             {(['patient', 'doctor', 'consultation', 'review'] as BookingStep[]).map((step, idx) => (
//                 <React.Fragment key={step}>
//                     <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold transition ${
//                         (
//                             (step === 'patient') ||
//                             (step === 'doctor' && isPatientStep) ||
//                             (step === 'consultation' && isDoctorStep) ||
//                             (step === 'review' && isConsultationStep)
//                         ) ? 'bg-blue-600 text-white' :
//                         currentStep === step ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-400' :
//                         'bg-slate-100 text-slate-500'
//                     }`}>
//                         {step === 'patient' && '1'}
//                         {step === 'doctor' && '2'}
//                         {step === 'consultation' && '3'}
//                         {step === 'review' && '4'}
//                     </div>
//                     {idx < 3 && <div className={`w-8 h-0.5 ${
//                         (
//                             (step === 'patient' && isPatientStep) ||
//                             (step === 'doctor' && isDoctorStep) ||
//                             (step === 'consultation' && isConsultationStep)
//                         ) ? 'bg-blue-600' : 'bg-slate-200'
//                     }`} />}
//                 </React.Fragment>
//             ))}
//         </div>
//     );

//     return (
//         <AdminScrollableContainer>
//             <div className="min-h-screen bg-slate-50">
//                 {/* Header */}
//                 <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
//                     <div className="max-w-6xl mx-auto px-6 py-4">
//                         <div className="flex items-center gap-2 text-xs text-slate-600 mb-3">
//                             <a href="/admin/appointments" className="hover:text-slate-900 transition">Appointments</a>
//                             <ChevronRight className="w-3 h-3" />
//                             <span className="text-slate-900 font-medium">New Appointment</span>
//                         </div>
//                         <div className="flex items-center justify-between">
//                             <div className="flex items-center gap-3">
//                                 <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
//                                     <CalendarPlus className="w-5 h-5 text-white" />
//                                 </div>
//                                 <h1 className="text-2xl font-bold text-slate-900">New Appointment</h1>
//                             </div>
//                             <StepIndicator />
//                         </div>
//                     </div>
//                 </div>

//     return (
//         <AdminScrollableContainer>
//             <div className="min-h-screen bg-slate-50">
//                 {/* Header */}
//                 <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
//                     <div className="max-w-6xl mx-auto px-6 py-4">
//                         <div className="flex items-center gap-2 text-xs text-slate-600 mb-3">
//                             <a href="/admin/appointments" className="hover:text-slate-900 transition">Appointments</a>
//                             <ChevronRight className="w-3 h-3" />
//                             <span className="text-slate-900 font-medium">New Appointment</span>
//                         </div>
//                         <div className="flex items-center justify-between">
//                             <div className="flex items-center gap-3">
//                                 <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
//                                     <CalendarPlus className="w-5 h-5 text-white" />
//                                 </div>
//                                 <h1 className="text-2xl font-bold text-slate-900">New Appointment</h1>
//                             </div>
//                             {currentScreen === 'booking' && (
//                                 <div className="flex items-center gap-2">
//                                     {(['patient', 'doctor', 'consultation', 'review'] as BookingStep[]).map((step, idx) => (
//                                         <React.Fragment key={step}>
//                                             <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold transition ${
//                                                 (
//                                                     (step === 'patient') ||
//                                                     (step === 'doctor' && isPatientStep) ||
//                                                     (step === 'consultation' && isDoctorStep) ||
//                                                     (step === 'review' && isConsultationStep)
//                                                 ) ? 'bg-blue-600 text-white' :
//                                                 currentStep === step ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-400' :
//                                                 'bg-slate-100 text-slate-500'
//                                             }`}>
//                                                 {step === 'patient' && '1'}
//                                                 {step === 'doctor' && '2'}
//                                                 {step === 'consultation' && '3'}
//                                                 {step === 'review' && '4'}
//                                             </div>
//                                             {idx < 3 && <div className={`w-8 h-0.5 ${
//                                                 (
//                                                     (step === 'patient' && isPatientStep) ||
//                                                     (step === 'doctor' && isDoctorStep) ||
//                                                     (step === 'consultation' && isConsultationStep)
//                                                 ) ? 'bg-blue-600' : 'bg-slate-200'
//                                             }`} />}
//                                         </React.Fragment>
//                                     ))}
//                                 </div>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                     {/* SCREEN 1: Booking Screen */}
//                     {currentScreen === 'booking' && (
//                         <div className="bg-white rounded-lg shadow-sm border border-slate-200">

//                             {/* Top Bar - Date & Patient Selection */}
//                             <div className="p-4 border-b border-slate-200 bg-slate-50/50">
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

//                                     {/* Date Selection - Left */}
//                                     <div>
//                                         <label className="block text-sm font-medium text-slate-700 mb-1">Appointment Date</label>
//                                         <input
//                                             type="date"
//                                             value={appointmentData.date}
//                                             onChange={(e) => setAppointmentData({ ...appointmentData, date: e.target.value })}
//                                             min={new Date().toISOString().split('T')[0]}
//                                             className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
//                                         />
//                                         {appointmentData.date && (
//                                             <div className="mt-1 text-xs text-slate-600">
//                                                 {new Date(appointmentData.date + 'T00:00:00').toLocaleDateString('en-IN', {
//                                                     weekday: 'short',
//                                                     year: 'numeric',
//                                                     month: 'short',
//                                                     day: 'numeric'
//                                                 })}
//                                             </div>
//                                         )}
//                                     </div>

//                                     {/* Patient Selection - Right */}
//                                     <div>
//                                         <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
//                                         {appointmentData.patient ? (
//                                             <div className="bg-slate-50 border border-slate-300 rounded-md p-2">
//                                                 <div className="flex items-center justify-between">
//                                                     <div>
//                                                         <div className="font-medium text-slate-900 text-sm">{appointmentData.patient.name}</div>
//                                                         <div className="text-xs text-slate-600">{appointmentData.patient.phone}</div>
//                                                     </div>
//                                                     <button
//                                                         onClick={() => setShowPatientSearch(true)}
//                                                         className="text-blue-600 hover:text-blue-700 text-xs font-medium"
//                                                     >
//                                                         Change
//                                                     </button>
//                                                 </div>
//                                             </div>
//                                         ) : (
//                                             <div className="flex gap-2">
//                                                 <button
//                                                     onClick={() => setShowPatientSearch(true)}
//                                                     className="flex-1 py-2 bg-slate-50 border border-slate-300 rounded-md text-blue-700 font-medium hover:bg-slate-100 transition text-sm"
//                                                 >
//                                                     Select Patient
//                                                 </button>
//                                                 <button
//                                                     onClick={() => setShowNewPatientForm(true)}
//                                                     className="px-3 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition text-sm whitespace-nowrap"
//                                                 >
//                                                     + New Patient
//                                                 </button>
//                                             </div>
//                                         )}
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Main Content - Doctor Selection & Details */}
//                             <div className="grid grid-cols-1 lg:grid-cols-10 gap-4">

//                                 {/* Left Side - Doctor Selection (70%) */}
//                                 <div className="lg:col-span-7">
//                                     <div className="bg-white rounded-lg border border-slate-200 p-4">
//                                         <h2 className="text-lg font-semibold text-slate-900 mb-3">Available Doctors & Slots</h2>

//                                         <div className="space-y-3">
//                                             {mockDoctors.map(doctor => (
//                                                 <div
//                                                     key={doctor.id}
//                                                     className={`border rounded-lg p-3 transition ${appointmentData.doctor?.id === doctor.id
//                                                         ? 'border-blue-500 bg-blue-50/50 shadow-sm'
//                                                         : 'border-slate-200 hover:border-slate-300'
//                                                         }`}
//                                                 >
//                                                     <div className="flex items-center justify-between mb-3">
//                                                         <div className="flex items-center gap-3">
//                                                             <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
//                                                                 {doctor.name.split(' ')[1][0]}
//                                                             </div>
//                                                             <div>
//                                                                 <div className="font-medium text-slate-900 text-sm">{doctor.name}</div>
//                                                                 <div className="text-xs text-slate-600">{doctor.specialty}</div>
//                                                             </div>
//                                                         </div>
//                                                         {appointmentData.doctor?.id === doctor.id && (
//                                                             <span className="px-2 py-1 bg-blue-600 text-white text-xs font-medium rounded">
//                                                                 SELECTED
//                                                             </span>
//                                                         )}
//                                                     </div>

//                                                     <div className="text-xs font-medium text-slate-700 mb-2">Available Time Slots:</div>
//                                                     <div className="grid grid-cols-4 gap-1">
//                                                         {doctor.slots.map(slot => (
//                                                             <button
//                                                                 key={slot}
//                                                                 onClick={() => setAppointmentData({ ...appointmentData, doctor, selectedSlot: slot })}
//                                                                 className={`py-1.5 px-2 rounded text-xs font-medium transition ${appointmentData.doctor?.id === doctor.id && appointmentData.selectedSlot === slot
//                                                                     ? 'bg-blue-600 text-white'
//                                                                     : 'bg-slate-100 text-slate-700 hover:bg-blue-100 hover:text-blue-700'
//                                                                     }`}
//                                                             >
//                                                                 {slot}
//                                                             </button>
//                                                         ))}
//                                                     </div>
//                                                 </div>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Right Side - Consultation Details (30%) */}
//                                 <div className="lg:col-span-3">
//                                     <div className="bg-slate-50 rounded-lg border border-slate-200 p-4 sticky top-4">
//                                         <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wide">Consultation Details</h3>

//                                         <div className="space-y-3">
//                                             <div>
//                                                 <label className="block text-xs font-medium text-slate-700 mb-1">Visit Time</label>
//                                                 <div className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-slate-700 text-sm">
//                                                     {appointmentData.selectedSlot || 'Select a time slot'}
//                                                 </div>
//                                             </div>

//                                             <div>
//                                                 <label className="block text-xs font-medium text-slate-700 mb-1">Consultation Type</label>
//                                                 <select
//                                                     value={appointmentData.consultationType}
//                                                     onChange={(e) => setAppointmentData({ ...appointmentData, consultationType: e.target.value })}
//                                                     className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-sm"
//                                                 >
//                                                     <option value="gynecology">Gynecology</option>
//                                                     <option value="obstetric">Obstetric</option>
//                                                 </select>
//                                             </div>

//                                             <div>
//                                                 <label className="block text-xs font-medium text-slate-700 mb-1">Reason for Visit</label>
//                                                 <textarea
//                                                     value={appointmentData.reason}
//                                                     onChange={(e) => setAppointmentData({ ...appointmentData, reason: e.target.value })}
//                                                     placeholder="Describe symptoms or reason..."
//                                                     rows={3}
//                                                     className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-sm resize-none"
//                                                 />
//                                             </div>
//                                         </div>

//                                         {/* Create Draft Button */}
//                                         <div className="mt-4">
//                                             <button
//                                                 onClick={handleCreateDraft}
//                                                 disabled={!canCreateDraft}
//                                                 className="w-full py-2 bg-green-600 text-white rounded font-medium text-sm hover:bg-green-700 transition disabled:bg-slate-300 disabled:cursor-not-allowed"
//                                             >
//                                                 Create Draft Appointment
//                                             </button>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     )}

//                     {/* SCREEN 2: Draft Appointment Created */}
//                     {currentScreen === 'draft' && (
//                         <div className="max-w-4xl mx-auto">
//                             <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">

//                                 {/* Status Header */}
//                                 <div className="bg-amber-500 px-6 py-4 text-white">
//                                     <div className="flex items-center gap-3 mb-1">
//                                         <Clock className="w-6 h-6" />
//                                         <h2 className="text-xl font-semibold">Appointment Drafted</h2>
//                                     </div>
//                                     <p className="text-amber-100 text-sm">Awaiting patient payment confirmation</p>
//                                 </div>

//                                 {/* Draft ID Banner */}
//                                 <div className="bg-amber-50 border-b border-amber-200 px-6 py-3">
//                                     <div className="flex items-center justify-between">
//                                         <div>
//                                             <div className="text-xs text-amber-700 font-medium uppercase tracking-wide">Draft ID</div>
//                                             <div className="text-xl font-semibold text-slate-900">{draftId}</div>
//                                         </div>
//                                         <div className="text-right">
//                                             <div className="text-xs text-amber-700 font-medium uppercase tracking-wide">Status</div>
//                                             <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 rounded">
//                                                 <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
//                                                 <span className="font-medium text-amber-700 text-sm">PENDING PAYMENT</span>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Appointment Details */}
//                                 <div className="p-6">
//                                     <h3 className="text-lg font-semibold text-slate-900 mb-4">Appointment Details</h3>

//                                     <div className="bg-slate-50 rounded border border-slate-200 p-4 space-y-3 mb-4">
//                                         <div className="grid grid-cols-2 gap-4">
//                                             <div>
//                                                 <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Patient Name</div>
//                                                 <div className="font-medium text-slate-900 text-sm">{appointmentData.patient?.name}</div>
//                                             </div>
//                                             <div>
//                                                 <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Contact</div>
//                                                 <div className="font-medium text-slate-900 text-sm">{appointmentData.patient?.phone}</div>
//                                             </div>
//                                             <div>
//                                                 <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Email</div>
//                                                 <div className="font-medium text-slate-900 text-sm">{appointmentData.patient?.email}</div>
//                                             </div>
//                                             <div>
//                                                 <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Appointment Date</div>
//                                                 <div className="font-medium text-slate-900 text-sm">
//                                                     {new Date(appointmentData.date + 'T00:00:00').toLocaleDateString('en-IN', {
//                                                         day: 'numeric',
//                                                         month: 'short',
//                                                         year: 'numeric'
//                                                     })}
//                                                 </div>
//                                             </div>
//                                             <div>
//                                                 <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Time Slot</div>
//                                                 <div className="font-medium text-slate-900 text-sm">{appointmentData.selectedSlot}</div>
//                                             </div>
//                                             <div>
//                                                 <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Doctor</div>
//                                                 <div className="font-medium text-slate-900 text-sm">{appointmentData.doctor?.name}</div>
//                                             </div>
//                                             <div>
//                                                 <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Specialty</div>
//                                                 <div className="font-medium text-slate-900 text-sm">{appointmentData.doctor?.specialty}</div>
//                                             </div>
//                                             <div>
//                                                 <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Consultation Type</div>
//                                                 <div className="font-medium text-slate-900 text-sm capitalize">
//                                                     {appointmentData.consultationType}
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         <div className="pt-3 border-t border-slate-200">
//                                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Reason for Visit</div>
//                                             <div className="text-slate-900 text-sm">{appointmentData.reason}</div>
//                                         </div>

//                                         <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
//                                             <span className="text-sm font-medium text-slate-900">Consultation Fee</span>
//                                             <span className="text-xl font-semibold text-slate-900">₹500</span>
//                                         </div>
//                                     </div>

//                                     {/* Payment Link Section */}
//                                     <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
//                                         <div className="flex items-start gap-3">
//                                             <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center flex-shrink-0">
//                                                 <Link2 className="w-4 h-4 text-white" />
//                                             </div>
//                                             <div className="flex-1">
//                                                 <h4 className="font-medium text-slate-900 text-sm mb-1">Payment Link</h4>
//                                                 <p className="text-xs text-slate-600 mb-3">
//                                                     Share this link with the patient to complete the payment. The appointment will be confirmed once payment is received.
//                                                 </p>
//                                                 <div className="bg-white border border-blue-300 rounded p-3 mb-3">
//                                                     <div className="flex items-center justify-between gap-3">
//                                                         <code className="text-xs text-blue-700 font-mono break-all">{paymentLink}</code>
//                                                         <button
//                                                             onClick={() => navigator.clipboard.writeText(paymentLink)}
//                                                             className="px-3 py-1 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700 transition whitespace-nowrap"
//                                                         >
//                                                             Copy Link
//                                                         </button>
//                                                     </div>
//                                                 </div>
//                                                 <button className="w-full py-2 bg-green-600 text-white rounded font-medium text-sm hover:bg-green-700 transition flex items-center justify-center gap-2">
//                                                     <Share2 className="w-4 h-4" />
//                                                     Share via WhatsApp / SMS / Email
//                                                 </button>
//                                             </div>
//                                         </div>
//                                     </div>

//                                     {/* Info Box */}
//                                     <div className="bg-amber-50 border border-amber-200 rounded p-3 mb-4">
//                                         <div className="flex gap-3">
//                                             <div className="text-amber-600 mt-0.5">
//                                                 <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
//                                                     <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
//                                                 </svg>
//                                             </div>
//                                             <div className="flex-1">
//                                                 <div className="font-medium text-amber-900 text-sm mb-1">Appointment Status</div>
//                                                 <p className="text-xs text-amber-800">
//                                                     This appointment is currently in <strong>DRAFT</strong> status. It will be automatically confirmed and scheduled once the patient completes the payment through the provided link.
//                                                 </p>
//                                             </div>
//                                         </div>
//                                     </div>

//                                     {/* Action Buttons */}
//                                     <div className="flex gap-3">
//                                         <button
//                                             className="flex-1 py-2 border border-slate-300 rounded font-medium text-sm hover:bg-slate-50 transition"
//                                         >
//                                             Print Draft Details
//                                         </button>
//                                         <button
//                                             onClick={() => {
//                                                 setCurrentScreen('booking');
//                                                 setAppointmentData({
//                                                     patient: null,
//                                                     date: new Date().toISOString().split('T')[0],
//                                                     doctor: null,
//                                                     selectedSlot: '',
//                                                     consultationType: 'gynecology',
//                                                     reason: '',
//                                                 });
//                                                 setSearchQuery('');
//                                             }}
//                                             className="flex-1 py-2 bg-blue-600 text-white rounded font-medium text-sm hover:bg-blue-700 transition"
//                                         >
//                                             Create New Appointment
//                                         </button>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     )}
//                 </div>

//                 {/* Patient Search Modal */}
//                 {showPatientSearch && (
//                     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//                         <div className="bg-white rounded-lg shadow-sm border border-slate-200 max-w-md w-full p-4">
//                             <div className="flex items-center justify-between mb-3">
//                                 <h3 className="text-lg font-semibold text-slate-900">Select Patient</h3>
//                                 <button
//                                     onClick={() => {
//                                         setShowPatientSearch(false);
//                                         setSearchQuery('');
//                                     }}
//                                     className="text-slate-400 hover:text-slate-600"
//                                 >
//                                     <X className="w-5 h-5" />
//                                 </button>
//                             </div>

//                             <div className="relative mb-3">
//                                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
//                                 <input
//                                     type="text"
//                                     placeholder="Search by name or phone..."
//                                     value={searchQuery}
//                                     onChange={(e) => setSearchQuery(e.target.value)}
//                                     className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-sm"
//                                     autoFocus
//                                 />
//                             </div>

//                             <div className="max-h-64 overflow-y-auto space-y-2 mb-3">
//                                 {filteredPatients.map(patient => (
//                                     <div
//                                         key={patient.id}
//                                         onClick={() => {
//                                             setAppointmentData({ ...appointmentData, patient });
//                                             setShowPatientSearch(false);
//                                             setSearchQuery('');
//                                         }}
//                                         className="p-3 border border-slate-200 rounded hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition"
//                                     >
//                                         <div className="font-medium text-slate-900 text-sm">{patient.name}</div>
//                                         <div className="text-xs text-slate-600">{patient.phone} • {patient.email}</div>
//                                     </div>
//                                 ))}
//                             </div>

//                             <button
//                                 onClick={() => {
//                                     setShowPatientSearch(false);
//                                     setShowNewPatientForm(true);
//                                 }}
//                                 className="w-full py-2 border border-dashed border-blue-300 rounded text-blue-600 font-medium hover:border-blue-500 hover:bg-blue-50 transition text-sm"
//                             >
//                                 + Create New Patient
//                             </button>
//                         </div>
//                     </div>
//                 )}

//                 {/* New Patient Form Modal */}
//                 {showNewPatientForm && (
//                     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//                         <div className="bg-white rounded-lg shadow-sm border border-slate-200 max-w-md w-full p-4">
//                             <div className="flex items-center justify-between mb-3">
//                                 <h3 className="text-lg font-semibold text-slate-900">Create New Patient</h3>
//                                 <button
//                                     onClick={() => setShowNewPatientForm(false)}
//                                     className="text-slate-400 hover:text-slate-600"
//                                 >
//                                     <X className="w-5 h-5" />
//                                 </button>
//                             </div>

//                             <div className="space-y-3">
//                                 <div>
//                                     <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
//                                     <input
//                                         type="text"
//                                         placeholder="Enter full name"
//                                         className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-sm"
//                                     />
//                                 </div>
//                                 <div>
//                                     <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number *</label>
//                                     <input
//                                         type="tel"
//                                         placeholder="10-digit mobile number"
//                                         className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-sm"
//                                     />
//                                 </div>
//                                 <div>
//                                     <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
//                                     <input
//                                         type="email"
//                                         placeholder="email@example.com"
//                                         className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-sm"
//                                     />
//                                 </div>
//                                 <div className="grid grid-cols-2 gap-3">
//                                     <div>
//                                         <label className="block text-xs font-medium text-slate-700 mb-1">Age</label>
//                                         <input
//                                             type="number"
//                                             placeholder="Age"
//                                             className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-sm"
//                                         />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-medium text-slate-700 mb-1">Gender</label>
//                                         <select className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-sm">
//                                             <option>Male</option>
//                                             <option>Female</option>
//                                             <option>Other</option>
//                                         </select>
//                                     </div>
//                                 </div>
//                             </div>

//                             <div className="mt-4 flex gap-3">
//                                 <button
//                                     onClick={() => setShowNewPatientForm(false)}
//                                     className="flex-1 py-2 border border-slate-300 rounded font-medium text-sm hover:bg-slate-50 transition"
//                                 >
//                                     Cancel
//                                 </button>
//                                 <button
//                                     className="flex-1 py-2 bg-blue-600 text-white rounded font-medium text-sm hover:bg-blue-700 transition"
//                                 >
//                                     Create Patient
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </AdminScrollableContainer>
//     );
// }