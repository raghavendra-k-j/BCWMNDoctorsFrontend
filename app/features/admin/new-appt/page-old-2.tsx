// import React, { useState } from 'react';
// import { CalendarPlus, Search, User, X, ChevronRight, Check, Clock, Share2, Link2, AlertCircle, CheckCircle, ChevronLeft } from 'lucide-react';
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

// type BookingStep = 'details' | 'doctor' | 'review' | 'draft';

// // Mock Data
// const mockPatients: Patient[] = [
//     { id: '1', name: 'John Doe', phone: '9876543210', email: 'john@example.com' },
//     { id: '2', name: 'Jane Smith', phone: '9876543211', email: 'jane@example.com' },
//     { id: '3', name: 'Robert Johnson', phone: '9876543212', email: 'robert@example.com' },
//     { id: '4', name: 'Emily Williams', phone: '9876543213', email: 'emily@example.com' },
// ];

// const mockDoctors: Doctor[] = [
//     { id: '1', name: 'Dr. Sarah Wilson', specialty: 'Gynecology', slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM'] },
//     { id: '2', name: 'Dr. Michael Brown', specialty: 'Obstetric', slots: ['09:30 AM', '11:30 AM', '03:00 PM', '04:00 PM'] },
//     { id: '3', name: 'Dr. Emily Davis', specialty: 'Gynecology', slots: ['10:00 AM', '12:00 PM', '02:30 PM', '05:00 PM'] },
//     { id: '4', name: 'Dr. James Miller', specialty: 'Obstetric', slots: ['09:00 AM', '10:30 AM', '01:00 PM', '04:30 PM'] },
// ];

// export default function AppointmentScheduler() {
//     const [currentStep, setCurrentStep] = useState<BookingStep>('details');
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
//     const isDetailsValid = appointmentData.patient && appointmentData.date && appointmentData.consultationType && appointmentData.reason;
//     const isDoctorValid = appointmentData.doctor && appointmentData.selectedSlot;

//     const handleNextStep = () => {
//         if (currentStep === 'details' && isDetailsValid) {
//             setCurrentStep('doctor');
//         } else if (currentStep === 'doctor' && isDoctorValid) {
//             setCurrentStep('review');
//         }
//     };

//     const handlePrevStep = () => {
//         if (currentStep === 'doctor') setCurrentStep('details');
//         else if (currentStep === 'review') setCurrentStep('doctor');
//     };

//     const handleCreateDraft = () => {
//         const id = 'DRAFT-' + Math.floor(Math.random() * 100000);
//         setDraftId(id);
//         setCurrentStep('draft');
//     };

//     const paymentLink = `https://hospital.com/pay/${draftId}`;

//     const StepIndicator = () => {
//         const getStepNumber = (step: 'details' | 'doctor' | 'review'): React.ReactNode => {
//             const stepIsCompleted = 
//                 (step === 'details') ||
//                 (step === 'doctor' && isDetailsValid) ||
//                 (step === 'review' && isDoctorValid);
            
//             if (stepIsCompleted) {
//                 return <Check className="w-4 h-4" />;
//             }
            
//             const stepNumbers: { [key in 'details' | 'doctor' | 'review']: string } = {
//                 'details': '1',
//                 'doctor': '2',
//                 'review': '3'
//             };
            
//             return stepNumbers[step];
//         };

//         return (
//             <div className="flex items-center gap-1.5">
//                 {(['details', 'doctor', 'review'] as const).map((step, idx) => (
//                     <React.Fragment key={step}>
//                         <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition ${
//                             (
//                                 (step === 'details') ||
//                                 (step === 'doctor' && isDetailsValid) ||
//                                 (step === 'review' && isDoctorValid)
//                             ) ? 'bg-green-600 text-white' :
//                             currentStep === step ? 'bg-blue-600 text-white ring-2 ring-blue-300' :
//                             'bg-slate-200 text-slate-600'
//                         }`}>
//                             {getStepNumber(step)}
//                         </div>
//                         {idx < 2 && <div className={`w-6 h-0.5 transition ${
//                             (
//                                 (step === 'details' && isDetailsValid) ||
//                                 (step === 'doctor' && isDoctorValid)
//                             ) ? 'bg-green-600' : 'bg-slate-200'
//                         }`} />}
//                     </React.Fragment>
//                 ))}
//             </div>
//         );
//     };

//     // STEP 1: Details Collection (Patient, Date, Consultation Type, Reason)
//     const DetailsStep = () => (
//         <div className="space-y-6">
//             <div>
//                 <h2 className="text-2xl font-bold text-slate-900 mb-2">Appointment Details</h2>
//                 <p className="text-slate-600">Start by collecting patient information and appointment details</p>
//             </div>

//             {/* Patient Selection */}
//             <div className="bg-white border border-slate-200 rounded-lg p-6">
//                 <h3 className="text-lg font-bold text-slate-900 mb-4">Patient Information</h3>
//                 {appointmentData.patient ? (
//                     <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-4 mb-4">
//                         <div className="flex items-start justify-between">
//                             <div>
//                                 <div className="font-bold text-slate-900">{appointmentData.patient.name}</div>
//                                 <div className="text-sm text-slate-600 mt-1">{appointmentData.patient.phone}</div>
//                                 <div className="text-sm text-slate-600">{appointmentData.patient.email}</div>
//                             </div>
//                             <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
//                         </div>
//                     </div>
//                 ) : null}
//                 <div className="flex gap-3">
//                     <button
//                         onClick={() => setShowPatientSearch(true)}
//                         className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
//                     >
//                         {appointmentData.patient ? 'Change Patient' : 'Select Patient'}
//                     </button>
//                     <button
//                         onClick={() => setShowNewPatientForm(true)}
//                         className="flex-1 py-3 border-2 border-slate-300 rounded-lg text-slate-700 font-semibold hover:border-slate-400 transition"
//                     >
//                         + New Patient
//                     </button>
//                 </div>
//             </div>

//             {/* Date & Consultation Type */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div className="bg-white border border-slate-200 rounded-lg p-6">
//                     <label className="block text-sm font-bold text-slate-900 mb-3">Appointment Date</label>
//                     <input
//                         type="date"
//                         value={appointmentData.date}
//                         onChange={(e) => setAppointmentData({ ...appointmentData, date: e.target.value })}
//                         min={new Date().toISOString().split('T')[0]}
//                         className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-medium"
//                     />
//                     {appointmentData.date && (
//                         <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
//                             <div className="text-xs text-blue-700 font-bold uppercase tracking-wide mb-1">Selected Date</div>
//                             <div className="font-semibold text-blue-900">
//                                 {new Date(appointmentData.date + 'T00:00:00').toLocaleDateString('en-IN', {
//                                     weekday: 'short',
//                                     year: 'numeric',
//                                     month: 'short',
//                                     day: 'numeric'
//                                 })}
//                             </div>
//                         </div>
//                     )}
//                 </div>

//                 <div className="bg-white border border-slate-200 rounded-lg p-6">
//                     <label className="block text-sm font-bold text-slate-900 mb-3">Consultation Type</label>
//                     <select
//                         value={appointmentData.consultationType}
//                         onChange={(e) => setAppointmentData({ ...appointmentData, consultationType: e.target.value })}
//                         className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-medium"
//                     >
//                         <option value="gynecology">Gynecology</option>
//                         <option value="obstetric">Obstetric</option>
//                     </select>
//                 </div>
//             </div>

//             {/* Reason for Visit */}
//             <div className="bg-white border border-slate-200 rounded-lg p-6">
//                 <label className="block text-sm font-bold text-slate-900 mb-3">Reason for Visit</label>
//                 <textarea
//                     value={appointmentData.reason}
//                     onChange={(e) => setAppointmentData({ ...appointmentData, reason: e.target.value })}
//                     placeholder="Describe symptoms, concerns, or reason for consultation..."
//                     rows={5}
//                     className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none font-medium"
//                 />
//             </div>
//         </div>
//     );

//     // STEP 2: Doctor & Slot Selection
//     const DoctorStep = () => (
//         <div className="space-y-6">
//             <div>
//                 <h2 className="text-2xl font-bold text-slate-900 mb-2">Select Doctor & Time Slot</h2>
//                 <p className="text-slate-600">Choose an available doctor and appointment time</p>
//             </div>

//             <div className="space-y-4">
//                 {mockDoctors.map(doctor => (
//                     <div
//                         key={doctor.id}
//                         onClick={() => setAppointmentData({ ...appointmentData, doctor, selectedSlot: '' })}
//                         className={`border-2 rounded-lg p-6 cursor-pointer transition ${appointmentData.doctor?.id === doctor.id
//                             ? 'border-blue-500 bg-blue-50'
//                             : 'border-slate-200 hover:border-slate-300 bg-white'
//                         }`}
//                     >
//                         <div className="flex items-start justify-between mb-4">
//                             <div className="flex items-start gap-4">
//                                 <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
//                                     {doctor.name.split(' ')[1][0]}
//                                 </div>
//                                 <div>
//                                     <div className="font-bold text-lg text-slate-900">{doctor.name}</div>
//                                     <div className="text-slate-600 text-sm">{doctor.specialty}</div>
//                                 </div>
//                             </div>
//                             {appointmentData.doctor?.id === doctor.id && (
//                                 <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full">SELECTED</span>
//                             )}
//                         </div>

//                         <div className="text-sm font-semibold text-slate-700 mb-3">Available Time Slots:</div>
//                         <div className="grid grid-cols-6 gap-2">
//                             {doctor.slots.map(slot => (
//                                 <button
//                                     key={slot}
//                                     onClick={(e) => {
//                                         e.stopPropagation();
//                                         setAppointmentData({ ...appointmentData, doctor, selectedSlot: slot });
//                                     }}
//                                     className={`py-2.5 px-3 rounded text-xs font-semibold transition ${appointmentData.doctor?.id === doctor.id && appointmentData.selectedSlot === slot
//                                         ? 'bg-blue-600 text-white shadow-md'
//                                         : 'bg-slate-100 text-slate-700 hover:bg-blue-100 hover:text-blue-700'
//                                     }`}
//                                 >
//                                     {slot}
//                                 </button>
//                             ))}
//                         </div>
//                     </div>
//                 ))}
//             </div>
//         </div>
//     );

//     // STEP 3: Review & Confirm
//     const ReviewStep = () => (
//         <div className="space-y-6">
//             <div>
//                 <h2 className="text-2xl font-bold text-slate-900 mb-2">Review & Confirm</h2>
//                 <p className="text-slate-600">Please verify all details before creating the draft appointment</p>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 {/* Patient Info */}
//                 <div className="bg-white border border-slate-200 rounded-lg p-6">
//                     <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">Patient Information</h3>
//                     <div className="space-y-3">
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Name</div>
//                             <div className="font-semibold text-slate-900">{appointmentData.patient?.name}</div>
//                         </div>
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Phone</div>
//                             <div className="font-semibold text-slate-900">{appointmentData.patient?.phone}</div>
//                         </div>
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Email</div>
//                             <div className="font-semibold text-slate-900">{appointmentData.patient?.email}</div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Appointment Details */}
//                 <div className="bg-white border border-slate-200 rounded-lg p-6">
//                     <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">Appointment</h3>
//                     <div className="space-y-3">
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Date</div>
//                             <div className="font-semibold text-slate-900">
//                                 {new Date(appointmentData.date + 'T00:00:00').toLocaleDateString('en-IN', {
//                                     weekday: 'short',
//                                     year: 'numeric',
//                                     month: 'short',
//                                     day: 'numeric'
//                                 })}
//                             </div>
//                         </div>
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Time</div>
//                             <div className="font-semibold text-slate-900">{appointmentData.selectedSlot}</div>
//                         </div>
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Consultation Fee</div>
//                             <div className="font-semibold text-lg text-slate-900">₹500</div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Doctor Info */}
//                 <div className="bg-white border border-slate-200 rounded-lg p-6">
//                     <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">Doctor</h3>
//                     <div className="space-y-3">
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Name</div>
//                             <div className="font-semibold text-slate-900">{appointmentData.doctor?.name}</div>
//                         </div>
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Specialty</div>
//                             <div className="font-semibold text-slate-900">{appointmentData.doctor?.specialty}</div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Consultation Type & Reason */}
//                 <div className="bg-white border border-slate-200 rounded-lg p-6">
//                     <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">Consultation Details</h3>
//                     <div className="space-y-3">
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Type</div>
//                             <div className="font-semibold text-slate-900 capitalize">{appointmentData.consultationType}</div>
//                         </div>
//                         <div>
//                             <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Reason</div>
//                             <div className="text-sm text-slate-700 line-clamp-3">{appointmentData.reason}</div>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );

//     return (
//         <AdminScrollableContainer>
//             <div className="min-h-screen bg-slate-50">
//                 {/* Header */}
//                 <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
//                     <div className="max-w-5xl mx-auto px-6 py-4">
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
//                             {currentStep !== 'draft' && <StepIndicator />}
//                         </div>
//                     </div>
//                 </div>

//                 <div className="max-w-5xl mx-auto px-6 py-8">
//                     {/* SCREEN: Booking Steps */}
//                     {currentStep !== 'draft' && (
//                         <>
//                             <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
//                                 {currentStep === 'details' && <DetailsStep />}
//                                 {currentStep === 'doctor' && <DoctorStep />}
//                                 {currentStep === 'review' && <ReviewStep />}
//                             </div>

//                             {/* Navigation Buttons */}
//                             <div className="mt-8 flex gap-4 justify-between">
//                                 <button
//                                     onClick={handlePrevStep}
//                                     disabled={currentStep === 'details'}
//                                     className="flex items-center gap-2 px-6 py-3 border border-slate-300 rounded-lg font-semibold text-slate-900 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
//                                 >
//                                     <ChevronLeft className="w-4 h-4" />
//                                     Previous
//                                 </button>

//                                 {currentStep === 'review' ? (
//                                     <button
//                                         onClick={handleCreateDraft}
//                                         className="px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition shadow-lg"
//                                     >
//                                         Create Draft Appointment
//                                     </button>
//                                 ) : (
//                                     <button
//                                         onClick={handleNextStep}
//                                         disabled={
//                                             (currentStep === 'details' && !isDetailsValid) ||
//                                             (currentStep === 'doctor' && !isDoctorValid)
//                                         }
//                                         className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-slate-300 disabled:cursor-not-allowed"
//                                     >
//                                         Next
//                                         <ChevronRight className="w-4 h-4" />
//                                     </button>
//                                 )}
//                             </div>
//                         </>
//                     )}

//                     {/* SCREEN: Draft Appointment Created */}
//                     {currentStep === 'draft' && (
//                         <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
//                             {/* Success Header */}
//                             <div className="bg-green-600 px-8 py-6 text-white">
//                                 <div className="flex items-center gap-3 mb-2">
//                                     <CheckCircle className="w-8 h-8" />
//                                     <h2 className="text-2xl font-bold">Appointment Draft Created Successfully</h2>
//                                 </div>
//                                 <p className="text-green-100">Awaiting patient payment confirmation</p>
//                             </div>

//                             {/* Draft ID */}
//                             <div className="bg-green-50 border-b border-green-200 px-8 py-4">
//                                 <div className="flex items-center justify-between">
//                                     <div>
//                                         <div className="text-xs text-green-700 font-bold uppercase tracking-wide">Draft ID</div>
//                                         <div className="text-2xl font-bold text-slate-900">{draftId}</div>
//                                     </div>
//                                     <div className="text-right">
//                                         <div className="text-xs text-green-700 font-bold uppercase tracking-wide">Status</div>
//                                         <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-100 rounded-full">
//                                             <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
//                                             <span className="font-bold text-amber-700">PENDING PAYMENT</span>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Summary */}
//                             <div className="p-8">
//                                 <h3 className="text-lg font-bold text-slate-900 mb-6">Appointment Summary</h3>

//                                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
//                                     <div className="bg-slate-50 rounded-lg p-4">
//                                         <div className="text-xs text-slate-600 uppercase tracking-wide font-bold mb-1">Patient</div>
//                                         <div className="font-semibold text-slate-900">{appointmentData.patient?.name}</div>
//                                     </div>
//                                     <div className="bg-slate-50 rounded-lg p-4">
//                                         <div className="text-xs text-slate-600 uppercase tracking-wide font-bold mb-1">Date</div>
//                                         <div className="font-semibold text-slate-900">
//                                             {new Date(appointmentData.date + 'T00:00:00').toLocaleDateString('en-IN', {
//                                                 month: 'short',
//                                                 day: 'numeric'
//                                             })}
//                                         </div>
//                                     </div>
//                                     <div className="bg-slate-50 rounded-lg p-4">
//                                         <div className="text-xs text-slate-600 uppercase tracking-wide font-bold mb-1">Time</div>
//                                         <div className="font-semibold text-slate-900">{appointmentData.selectedSlot}</div>
//                                     </div>
//                                     <div className="bg-slate-50 rounded-lg p-4">
//                                         <div className="text-xs text-slate-600 uppercase tracking-wide font-bold mb-1">Fee</div>
//                                         <div className="font-semibold text-slate-900">₹500</div>
//                                     </div>
//                                 </div>

//                                 {/* Payment Link */}
//                                 <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6 mb-6">
//                                     <div className="flex items-start gap-4">
//                                         <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
//                                             <Link2 className="w-5 h-5 text-white" />
//                                         </div>
//                                         <div className="flex-1">
//                                             <h4 className="font-bold text-slate-900 mb-2">Payment Link</h4>
//                                             <p className="text-sm text-slate-700 mb-4">
//                                                 Share this link with the patient to complete the payment.
//                                             </p>
//                                             <div className="bg-white border border-blue-300 rounded-lg p-3 mb-3">
//                                                 <div className="flex items-center justify-between gap-3">
//                                                     <code className="text-xs text-blue-700 font-mono break-all">{paymentLink}</code>
//                                                     <button
//                                                         onClick={() => navigator.clipboard.writeText(paymentLink)}
//                                                         className="px-3 py-1 bg-blue-600 text-white rounded text-xs font-semibold hover:bg-blue-700 transition whitespace-nowrap"
//                                                     >
//                                                         Copy
//                                                     </button>
//                                                 </div>
//                                             </div>
//                                             <button className="w-full py-2 bg-green-600 text-white rounded-lg font-semibold text-sm hover:bg-green-700 transition flex items-center justify-center gap-2">
//                                                 <Share2 className="w-4 h-4" />
//                                                 Share Payment Link
//                                             </button>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Action Buttons */}
//                                 <div className="flex gap-4">
//                                     <button className="flex-1 py-3 border-2 border-slate-300 rounded-lg font-semibold hover:bg-slate-50 transition">
//                                         Print Details
//                                     </button>
//                                     <button
//                                         onClick={() => {
//                                             setCurrentStep('details');
//                                             setAppointmentData({
//                                                 patient: null,
//                                                 date: new Date().toISOString().split('T')[0],
//                                                 doctor: null,
//                                                 selectedSlot: '',
//                                                 consultationType: 'gynecology',
//                                                 reason: '',
//                                             });
//                                             setSearchQuery('');
//                                         }}
//                                         className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
//                                     >
//                                         Create Another Appointment
//                                     </button>
//                                 </div>
//                             </div>
//                         </div>
//                     )}
//                 </div>

//                 {/* Patient Search Modal */}
//                 {showPatientSearch && (
//                     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//                         <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
//                             <div className="flex items-center justify-between mb-4">
//                                 <h3 className="text-lg font-bold text-slate-900">Select Patient</h3>
//                                 <button
//                                     onClick={() => {
//                                         setShowPatientSearch(false);
//                                         setSearchQuery('');
//                                     }}
//                                     className="text-slate-400 hover:text-slate-600"
//                                 >
//                                     <X className="w-6 h-6" />
//                                 </button>
//                             </div>

//                             <div className="relative mb-4">
//                                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
//                                 <input
//                                     type="text"
//                                     placeholder="Search by name or phone..."
//                                     value={searchQuery}
//                                     onChange={(e) => setSearchQuery(e.target.value)}
//                                     className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                                     autoFocus
//                                 />
//                             </div>

//                             <div className="max-h-72 overflow-y-auto space-y-2 mb-4">
//                                 {filteredPatients.map(patient => (
//                                     <div
//                                         key={patient.id}
//                                         onClick={() => {
//                                             setAppointmentData({ ...appointmentData, patient });
//                                             setShowPatientSearch(false);
//                                             setSearchQuery('');
//                                         }}
//                                         className="p-3 border border-slate-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition"
//                                     >
//                                         <div className="font-semibold text-slate-900 text-sm">{patient.name}</div>
//                                         <div className="text-xs text-slate-600">{patient.phone} • {patient.email}</div>
//                                     </div>
//                                 ))}
//                             </div>

//                             <button
//                                 onClick={() => {
//                                     setShowPatientSearch(false);
//                                     setShowNewPatientForm(true);
//                                 }}
//                                 className="w-full py-3 border-2 border-dashed border-blue-300 rounded-lg text-blue-600 font-semibold hover:border-blue-500 hover:bg-blue-50 transition"
//                             >
//                                 + Create New Patient
//                             </button>
//                         </div>
//                     </div>
//                 )}

//                 {/* New Patient Form Modal */}
//                 {showNewPatientForm && (
//                     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//                         <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
//                             <div className="flex items-center justify-between mb-4">
//                                 <h3 className="text-lg font-bold text-slate-900">Create New Patient</h3>
//                                 <button
//                                     onClick={() => setShowNewPatientForm(false)}
//                                     className="text-slate-400 hover:text-slate-600"
//                                 >
//                                     <X className="w-6 h-6" />
//                                 </button>
//                             </div>

//                             <div className="space-y-4">
//                                 <div>
//                                     <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name *</label>
//                                     <input
//                                         type="text"
//                                         placeholder="Enter full name"
//                                         className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                                     />
//                                 </div>
//                                 <div>
//                                     <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number *</label>
//                                     <input
//                                         type="tel"
//                                         placeholder="10-digit mobile number"
//                                         className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                                     />
//                                 </div>
//                                 <div>
//                                     <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
//                                     <input
//                                         type="email"
//                                         placeholder="email@example.com"
//                                         className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                                     />
//                                 </div>
//                                 <div className="grid grid-cols-2 gap-4">
//                                     <div>
//                                         <label className="block text-sm font-semibold text-slate-700 mb-2">Age</label>
//                                         <input
//                                             type="number"
//                                             placeholder="Age"
//                                             className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                                         />
//                                     </div>
//                                     <div>
//                                         <label className="block text-sm font-semibold text-slate-700 mb-2">Gender</label>
//                                         <select className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
//                                             <option>Male</option>
//                                             <option>Female</option>
//                                             <option>Other</option>
//                                         </select>
//                                     </div>
//                                 </div>
//                             </div>

//                             <div className="mt-6 flex gap-3">
//                                 <button
//                                     onClick={() => setShowNewPatientForm(false)}
//                                     className="flex-1 py-3 border border-slate-300 rounded-lg font-semibold hover:bg-slate-50 transition"
//                                 >
//                                     Cancel
//                                 </button>
//                                 <button
//                                     className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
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
