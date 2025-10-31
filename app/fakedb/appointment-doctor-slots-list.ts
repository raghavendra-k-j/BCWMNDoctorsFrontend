export const doctorsList = [
    { id: 1, firstName: "Dr. Latha", lastName: "Venkataram", specialization: "Obstetrics & Gynecology", experience: 20, consultationFee: 800, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-46.png" },
    { id: 2, firstName: "Dr. Shreelakshmi", lastName: "G", specialization: "Obstetrics & Gynecology", experience: 15, consultationFee: 700, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-47.png" },
    { id: 3, firstName: "Dr. Vinutha", lastName: "G", specialization: "Obstetrics & Gynecology", experience: 12, consultationFee: 650, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-48.png" },
    { id: 4, firstName: "Dr. Srimathy", lastName: "Raman", specialization: "Obstetrics & Gynecology", experience: 18, consultationFee: 750, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-49.png" },
    { id: 5, firstName: "Dr. Saritha", lastName: "Mudium", specialization: "Obstetrics & Gynecology", experience: 14, consultationFee: 680, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-52.png" },
    { id: 6, firstName: "Dr. Prakruthi", lastName: "K.P.", specialization: "Obstetrics & Gynecology", experience: 13, consultationFee: 720, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-53.png" },
    { id: 7, firstName: "Dr. Reena", lastName: "Lethicia", specialization: "Obstetrics & Gynecology", experience: 11, consultationFee: 690, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-54.png" },
    { id: 8, firstName: "Dr. Neelam", lastName: "Saraswat", specialization: "Obstetrics & Gynecology", experience: 16, consultationFee: 730, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-55.png" },
    { id: 9, firstName: "Dr. Bhargavi", lastName: "Brahmakal", specialization: "Obstetrics & Gynecology", experience: 15, consultationFee: 710, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-56.png" },
    { id: 10, firstName: "Dr. Padmaja", lastName: "T.J.", specialization: "Obstetrics & Gynecology", experience: 12, consultationFee: 660, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-57.png" },
    { id: 11, firstName: "Dr. Ashwini", lastName: "J A", specialization: "Obstetrics & Gynecology", experience: 14, consultationFee: 740, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-58.png" },
    { id: 12, firstName: "Dr. Ramya", lastName: "Priya", specialization: "Obstetrics & Gynecology", experience: 10, consultationFee: 670, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-59.png" },
    { id: 13, firstName: "Dr. Vinita", lastName: "Udupa", specialization: "Obstetrics & Gynecology", experience: 17, consultationFee: 780, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner.png" },
    { id: 14, firstName: "Dr Ashwitha", lastName: "Gundmi", specialization: "Obstetrics & Gynecology", experience: 13, consultationFee: 700, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-1.png" },
    { id: 15, firstName: "Dr. Sowmya", lastName: "Sadanandappa", specialization: "Obstetrics & Gynecology", experience: 16, consultationFee: 750, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-2.png" },
    { id: 16, firstName: "Dr. Sai Keerthana", lastName: "Setty", specialization: "Physiotherapy", experience: 8, consultationFee: 400, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-60.png" },
    { id: 17, firstName: "Dr. Varsha V", lastName: "Kumar", specialization: "Physiotherapy", experience: 9, consultationFee: 420, photoUrl: "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-3.png" },
];

export const timeSlotsList = [
    { id: 1, startTime: { hours: 9, minutes: 0 }, endTime: { hours: 9, minutes: 30 } },
    { id: 2, startTime: { hours: 9, minutes: 30 }, endTime: { hours: 10, minutes: 0 } },
    { id: 3, startTime: { hours: 10, minutes: 0 }, endTime: { hours: 10, minutes: 30 } },
    { id: 4, startTime: { hours: 14, minutes: 0 }, endTime: { hours: 14, minutes: 30 } },
    { id: 5, startTime: { hours: 14, minutes: 30 }, endTime: { hours: 15, minutes: 0 } },
    { id: 6, startTime: { hours: 15, minutes: 0 }, endTime: { hours: 15, minutes: 30 } },
];

function formatTime(hours: number, minutes: number): string {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

export const doctorWithSlotsJson = doctorsList.map((doctor, doctorIndex) => {
    const numSlots = 3 + (doctorIndex % 4);
    const doctorSlots = timeSlotsList.slice(0, numSlots);

    return {
        doctor: {
            id: doctor.id,
            firstName: doctor.firstName,
            lastName: doctor.lastName,
            specialization: doctor.specialization,
            experience: doctor.experience,
            consultationFee: doctor.consultationFee,
            photoUrl: doctor.photoUrl
        },
        slots: doctorSlots.map((timeSlot) => ({
            id: timeSlot.id,
            startTime: formatTime(timeSlot.startTime.hours, timeSlot.startTime.minutes),
            endTime: formatTime(timeSlot.endTime.hours, timeSlot.endTime.minutes)
        }))
    };
});