// import React from "react";
// import { AppointmentHeader } from "./components/header";
// import { AppointmentStepper } from "./components/stepper";
// import { PatientSelection } from "./components/patient-selection";
// import { Confirmation } from "./components/confirmation";
// import {
//     AppointmentSlots,
//     type Doctor,
//     type TimeSlot,
//     type Service,
//     type Holiday,
//     SlotStatus
// } from "@/features/appointments/slots-view/exports";
// import { User, Clock, Check } from "lucide-react";
// import { ScrollableMain } from "@/features/admin-shell/layout/scrollable-main";

// interface Patient {
//     id: string;
//     name: string;
//     phone: string;
//     email: string;
//     dateOfBirth: string;
// }

// type Step = 'patient' | 'slots' | 'confirmation';

// interface AppointmentData {
//     patient?: Patient;
//     doctor?: Doctor;
//     selectedSlot?: TimeSlot;
// }



// export default function NewAppointmentPage() {
//     const [currentStep, setCurrentStep] = React.useState<Step>('patient');
//     const [appointmentData, setAppointmentData] = React.useState<AppointmentData>({});
//     const [selectedDate, setSelectedDate] = React.useState(new Date());

//     const doctors: Doctor[] = [
//         { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Cardiology', avatar: '', services: ['cardiology'] },
//         { id: '2', name: 'Dr. Michael Chen', specialty: 'Dermatology', avatar: '', services: ['dermatology'] },
//         { id: '3', name: 'Dr. Emily Davis', specialty: 'Dentistry', avatar: '', services: ['dentistry'] },
//         { id: '4', name: 'Dr. Robert Wilson', specialty: 'Orthopedics', avatar: '', services: ['orthopedics'] },
//         { id: '5', name: 'Dr. Lisa Anderson', specialty: 'Pediatrics', avatar: '', services: ['pediatrics'] },
//         { id: '6', name: 'Dr. James Brown', specialty: 'Cardiology', avatar: '', services: ['cardiology'] },
//         { id: '7', name: 'Dr. Maria Garcia', specialty: 'Dermatology', avatar: '', services: ['dermatology'] },
//         { id: '8', name: 'Dr. David Lee', specialty: 'Dentistry', avatar: '', services: ['dentistry'] },
//         { id: '9', name: 'Dr. Jennifer White', specialty: 'Orthopedics', avatar: '', services: ['orthopedics'] },
//         { id: '10', name: 'Dr. Thomas Miller', specialty: 'Pediatrics', avatar: '', services: ['pediatrics'] },
//         { id: '11', name: 'Dr. Amanda Taylor', specialty: 'Cardiology', avatar: '', services: ['cardiology', 'pediatrics'] },
//         { id: '12', name: 'Dr. Kevin Martinez', specialty: 'Dermatology', avatar: '', services: ['dermatology', 'dentistry'] },
//     ];

//     const services: Service[] = [
//         { id: 'cardiology', name: 'Cardiology', description: 'Heart and cardiovascular care' },
//         { id: 'dermatology', name: 'Dermatology', description: 'Skin care and treatment' },
//         { id: 'dentistry', name: 'Dentistry', description: 'Dental care and procedures' },
//         { id: 'orthopedics', name: 'Orthopedics', description: 'Bone and joint care' },
//         { id: 'pediatrics', name: 'Pediatrics', description: 'Child healthcare' },
//     ];

//     const holidays: Holiday[] = [];

    
//     const generateMockSlots = (): TimeSlot[] => {
//         const slots: TimeSlot[] = [];
//         const timeSlots = ["9:00", "10:00", "11:00", "12:00", "1:00", "2:00", "3:00", "4:00", "5:00"];
//         const dateStr = selectedDate.toISOString().split('T')[0];

//         doctors.forEach(doctor => {
//             timeSlots.forEach(time => {
                
//                 const hasBooking = Math.random() > 0.7;
//                 const slot: TimeSlot = {
//                     time,
//                     status: hasBooking ? SlotStatus.BUSY : SlotStatus.FREE,
//                     doctorId: doctor.id,
//                     date: dateStr
//                 };

//                 if (hasBooking) {
//                     slot.booking = {
//                         id: `${doctor.id}-${time}-booking`,
//                         patientName: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Emma Wilson'][Math.floor(Math.random() * 4)],
//                         purpose: ['General Checkup', 'Consultation', 'Follow-up'][Math.floor(Math.random() * 3)],
//                         appointmentStatus: ['completed', 'registered', 'vital_sign_required'][Math.floor(Math.random() * 3)] as any
//                     };
//                 }

//                 slots.push(slot);
//             });
//         });

//         return slots;
//     };

//     const slots = generateMockSlots();

    // const steps = [
    //     { key: 'patient' as Step, label: 'Patient', icon: React.createElement('div', { className: 'w-4 h-4 rounded-full bg-current' }) },
    //     { key: 'slots' as Step, label: 'Time Slot', icon: React.createElement('div', { className: 'w-4 h-4 rounded-full bg-current' }) },
    //     { key: 'confirmation' as Step, label: 'Confirm', icon: React.createElement('div', { className: 'w-4 h-4 rounded-full bg-current' }) },
    // ];

    // const handlePatientSelect = (patient: Patient) => {
    //     setAppointmentData(prev => ({ ...prev, patient }));
    //     setCurrentStep('slots');
    // };

    // const handleSlotSelect = (slot: TimeSlot) => {
    //     // Find the doctor for this slot
    //     const doctor = doctors.find(d => d.id === slot.doctorId);
    //     if (doctor) {
    //         setAppointmentData(prev => ({
    //             ...prev,
    //             doctor,
    //             selectedSlot: slot
    //         }));
    //         setCurrentStep('confirmation');
    //     }
    // };

    // const handleAddAppointment = (doctorId: string, timeSlot: string) => {
    //     console.log('Add appointment for doctor:', doctorId, 'at time:', timeSlot);
    // };

    // const handleBack = () => {
    //     if (currentStep === 'slots') {
    //         setCurrentStep('patient');
    //     } else if (currentStep === 'confirmation') {
    //         setCurrentStep('slots');
    //     }
    // };

    // const handleConfirm = () => {
    //     // TODO: Implement appointment creation
    //     console.log('Creating appointment:', appointmentData);
    //     alert('Appointment created successfully!');
    // };

    // const renderStep = () => {
    //     switch (currentStep) {
    //         case 'patient':
    //             return <PatientSelection onNext={handlePatientSelect} />;
    //         case 'slots':
    //             return (
    //                 <AppointmentSlots
    //                     doctors={doctors}
    //                     services={services}
    //                     slots={slots}
    //                     holidays={holidays}
    //                     selectedDate={selectedDate}
    //                     onDateChange={setSelectedDate}
    //                     onSlotSelect={handleSlotSelect}
    //                     onAddAppointment={handleAddAppointment}
    //                     showFilters={true}
    //                     showDateSelector={false}
    //                     showSearch={true}
    //                     compact={false}
    //                 />
    //             );
    //         case 'confirmation':
    //             return (
    //                 <Confirmation
    //                     patient={appointmentData.patient!}
    //                     doctor={appointmentData.doctor!}
    //                     selectedSlot={appointmentData.selectedSlot!}
    //                     onBack={handleBack}
    //                     onConfirm={handleConfirm}
    //                 />
    //             );
    //     }
    // };

    // const getHeaderTitle = () => {
    //     switch (currentStep) {
    //         case 'patient':
    //             return 'New Appointment';
    //         case 'slots':
    //             return 'Select Time Slot';
    //         case 'confirmation':
    //             return 'Confirm Appointment';
    //         default:
    //             return 'New Appointment';
    //     }
    // };

    // const getHeaderSubtitle = () => {
    //     switch (currentStep) {
    //         case 'patient':
    //             return 'Schedule a new appointment for a patient';
    //         case 'slots':
    //             return `Selecting time slot for ${appointmentData.patient?.name}`;
    //         case 'confirmation':
    //             return 'Review and confirm appointment details';
    //         default:
    //             return '';
    //     }
    // };

    // return (
    //     <ScrollableMain>
    //         <AppointmentHeader
    //             title={getHeaderTitle()}
    //             subtitle={getHeaderSubtitle()}
    //             onBack={currentStep !== 'patient' ? handleBack : undefined}
    //         />

           

    //         <main className="px-6 pb-8">
    //             <div className="max-w-6xl mx-auto">
    //                 {renderStep()}
    //             </div>
    //         </main>
    //     </ScrollableMain>
    // );
// }

import React from 'react';
import PatientSelection from './components/patient-selection';

function page() {
  return (
    <div>
        <PatientSelection></PatientSelection>
    </div>
  );
}

export default page;
