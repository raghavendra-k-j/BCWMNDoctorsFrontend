import { AppointmentHeader } from "./header";

// ============================================================================
// COMMENTED OUT - Old Implementation
// ============================================================================
// This section contains the original implementation that has been refactored
// into separate components: AppointmentHeader, DoctorsList, and DoctorItemView
//
// The new architecture:
// - AppointmentHeader: Manages date, patient, doctor search, and specialty filter
// - DoctorsList: Displays filtered list of doctors
// - DoctorItemView: Individual doctor card with time slots
//
// ============================================================================
// ORIGINAL CODE:
//
// import { Observer } from "mobx-react-lite";
// import { useAdminNewAppointmentStore } from "../context";
// import { Badge } from "@/ui/components/badge";
// import { AppointmentSetup } from "./appointment-setup";
//
// function Header() {
//     const store = useAdminNewAppointmentStore();
// }
//
// function DoctorsList() {
//
// }
//
// function DoctorItemView() {
//
// }
//
// export function Step1Selection() {
//     const store = useAdminNewAppointmentStore();
//     return (<div>
//         <AppointmentSetup />
//     </div>);
//
//     return (
//         <div className="space-y-6">
//             {/* Doctors List with Time Slots */}
//             <div className="p-6 bg-surface border border-default rounded-lg">
//                 <div className="mb-5">
//                     <h3 className="text-base font-semibold text-strong">Available Doctors & Time Slots</h3>
//                     <p className="text-sm text-secondary mt-1">Select a time slot to book appointment</p>
//                 </div>
//
//                 <Observer>
//                     {() => {
//                         const filteredDoctors = store.getFilteredDoctors();
//                         return (
//                             <>
//                                 {filteredDoctors.length === 0 ? (
//                                     <div className="text-center py-12 text-secondary">
//                                         <p className="text-base mb-1">No doctors found</p>
//                                         <p className="text-sm">Try adjusting your search or filter criteria</p>
//                                     </div>
//                                 ) : (
//                                     <div className="space-y-4">
//                                         {filteredDoctors.map((doctor) => (
//                                             <DoctorCard key={doctor.id} doctor={doctor} />
//                                         ))}
//                                     </div>
//                                 )}
//                             </>
//                         );
//                     }}
//                 </Observer>
//             </div>
//         </div>
//     );
// }
//
// function DoctorCard({ doctor }: { doctor: any }) {
//     const store = useAdminNewAppointmentStore();
//
//     return (
//         <Observer>
//             {() => {
//                 const isSelected = store.selectedDoctor?.id === doctor.id;
//                 const hasAvailableSlots = doctor.availableSlots.some((slot: any) => slot.available);
//
//                 return (
//                     <div className={`p-5 border rounded-lg transition-colors ${isSelected ? 'border-primary bg-primary-50' : 'border-default hover:border-primary-200 hover:bg-background'}`}>
//                         <div className="flex items-start justify-between gap-4 mb-4">
//                             <div className="flex items-center gap-3 flex-1 min-w-0">
//                                 {/* Avatar */}
//                                 <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
//                                     <span className="text-sm font-semibold text-primary">
//                                         {doctor.name.split(' ').map((n: string) => n[0]).join('')}
//                                     </span>
//                                 </div>
//
//                                 {/* Doctor Info */}
//                                 <div className="flex-1 min-w-0">
//                                     <div className="flex items-center gap-2 mb-1">
//                                         <h4 className="text-[15px] font-semibold text-strong truncate">{doctor.name}</h4>
//                                         {isSelected && (
//                                             <Badge variant="default" className="text-xs px-2 py-0.5">Selected</Badge>
//                                         )}
//                                     </div>
//                                     <div className="flex items-center gap-3 flex-wrap">
//                                         <p className="text-sm text-secondary">{doctor.specialty}</p>
//                                         {hasAvailableSlots && (
//                                             <span className="text-sm text-success flex items-center gap-1">
//                                                 <span className="w-1.5 h-1.5 rounded-full bg-success inline-block"></span>
//                                                 {doctor.availableSlots.filter((s: any) => s.available).length} slots available
//                                             </span>
//                                         )}
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//
//                         {/* Time Slots - Always Visible */}
//                         {hasAvailableSlots ? (
//                             <div className="space-y-2">
//                                 <p className="text-sm font-medium text-default">Available Time Slots</p>
//                                 <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2">
//                                     {doctor.availableSlots.map((slot: any) => (
//                                         <TimeSlotButton
//                                             key={slot.id}
//                                             slot={slot}
//                                             doctorId={doctor.id}
//                                         />
//                                     ))}
//                                 </div>
//                             </div>
//                         ) : (
//                             <div>
//                                 <p className="text-sm text-destructive">No slots available for this doctor</p>
//                             </div>
//                         )}
//                     </div>
//                 );
//             }}
//         </Observer>
//     );
// }
//
// function TimeSlotButton({ slot, doctorId }: { slot: any; doctorId: string }) {
//     const store = useAdminNewAppointmentStore();
//
//     return (
//         <Observer>
//             {() => {
//                 const isSelected = store.selectedSlot?.id === slot.id && store.selectedDoctor?.id === doctorId;
//
//                 return (
//                     <button
//                         type="button"
//                         onClick={() => slot.available && store.selectSlotAndDoctor(doctorId, slot)}
//                         disabled={!slot.available}
//                         className={`
//                             px-3 py-2 text-sm rounded-md border transition-all whitespace-nowrap font-medium
//                             ${!slot.available
//                                 ? 'bg-neutral-50 text-tertiary border-secondary cursor-not-allowed opacity-50'
//                                 : isSelected
//                                     ? 'bg-primary text-on-primary border-primary shadow-sm'
//                                     : 'bg-surface text-default border-default hover:border-primary hover:bg-primary-50 hover:shadow-sm'
//                             }
//                         `}
//                     >
//                         {slot.time}
//                     </button>
//                 );
//             }}
//         </Observer>
//     );
// }
// ============================================================================
