export const appointmentListJson = [
    {
        "id": 1,
        "code": "APT001",
        "patient": {
            "id": 1,
            "firstName": "John",
            "lastName": "Doe",
            "email": "john.doe@example.com",
            "phone": "1234567890",
            "gender": "male",
            "dateOfBirth": "1980-01-01"
        },
        "doctor": {
            "id": 1,
            "firstName": "Latha",
            "lastName": "Venkataram",
            "email": "latha.venkataram@hospital.com",
            "phone": "9876543210",
            "gender": "female",
            "specialization": "Obstetrics and Gynecology"
        },
        "appointmentSlot": {
            "date": "2025-10-25T00:00:00.000Z",
            "slot": {
                "id": 1,
                "startTime": "09:00",
                "endTime": "10:00"
            }
        },
        "paymentStatus": "PENDING",
        "status": "TENTATIVE",
        "createdAt": "2025-10-20T10:00:00.000Z"
    },
    {
        "id": 2,
        "code": "APT002",
        "patient": {
            "id": 2,
            "firstName": "Jane",
            "lastName": "Smith",
            "email": "jane.smith@example.com",
            "phone": "1234567891",
            "gender": "female",
            "dateOfBirth": "1985-05-15"
        },
        "doctor": {
            "id": 2,
            "firstName": "Shreelakshmi",
            "lastName": "G",
            "email": "shreelakshmi.g@hospital.com",
            "phone": "9876543211",
            "gender": "female",
            "specialization": "Obstetrics and Gynecology"
        },
        "appointmentSlot": {
            "date": "2025-10-26T00:00:00.000Z",
            "slot": {
                "id": 2,
                "startTime": "10:00",
                "endTime": "11:00"
            }
        },
        "paymentStatus": "COMPLETED",
        "status": "CONFIRMED",
        "createdAt": "2025-10-21T11:00:00.000Z"
    },
    {
        "id": 3,
        "code": "APT003",
        "patient": {
            "id": 3,
            "firstName": "Alice",
            "lastName": "Johnson",
            "email": "alice.johnson@example.com",
            "phone": "1234567892",
            "gender": "female",
            "dateOfBirth": "1990-03-20"
        },
        "doctor": {
            "id": 3,
            "firstName": "Vinutha",
            "lastName": "G",
            "email": "vinutha.g@hospital.com",
            "phone": "9876543212",
            "gender": "female",
            "specialization": "Obstetrics and Gynecology"
        },
        "appointmentSlot": {
            "date": "2025-10-27T00:00:00.000Z",
            "slot": {
                "id": 3,
                "startTime": "14:00",
                "endTime": "15:00"
            }
        },
        "paymentStatus": "REFUNDED",
        "status": "CANCELLED",
        "createdAt": "2025-10-22T12:00:00.000Z"
    },
    {
        "id": 4,
        "code": "APT004",
        "patient": {
            "id": 4,
            "firstName": "Bob",
            "lastName": "Brown",
            "email": "bob.brown@example.com",
            "phone": "1234567893",
            "gender": "male",
            "dateOfBirth": "1975-12-10"
        },
        "doctor": {
            "id": 4,
            "firstName": "Srimathy",
            "lastName": "Raman",
            "email": "srimathy.raman@hospital.com",
            "phone": "9876543213",
            "gender": "female",
            "specialization": "Obstetrics and Gynecology"
        },
        "appointmentSlot": {
            "date": "2025-10-28T00:00:00.000Z",
            "slot": {
                "id": 4,
                "startTime": "16:00",
                "endTime": "17:00"
            }
        },
        "paymentStatus": "PENDING",
        "status": "TENTATIVE",
        "createdAt": "2025-10-23T13:00:00.000Z"
    },
    {
        "id": 5,
        "code": "APT005",
        "patient": {
            "id": 5,
            "firstName": "Charlie",
            "lastName": "Davis",
            "email": "charlie.davis@example.com",
            "phone": "1234567894",
            "gender": "male",
            "dateOfBirth": "1982-07-25"
        },
        "doctor": {
            "id": 5,
            "firstName": "Saritha",
            "lastName": "Mudium",
            "email": "saritha.mudium@hospital.com",
            "phone": "9876543214",
            "gender": "female",
            "specialization": "Obstetrics and Gynecology"
        },
        "appointmentSlot": {
            "date": "2025-10-29T00:00:00.000Z",
            "slot": {
                "id": 5,
                "startTime": "11:00",
                "endTime": "12:00"
            }
        },
        "paymentStatus": "COMPLETED",
        "status": "COMPLETED",
        "createdAt": "2025-10-24T14:00:00.000Z"
    }
];

export const appointmentDetailsJson = {
    "id": 1,
    "code": "APT001",
    "patient": {
        "id": 1,
        "firstName": "John",
        "lastName": "Doe",
        "email": "john.doe@example.com",
        "phone": "1234567890",
        "gender": "male",
        "dateOfBirth": "1980-01-01"
    },
    "doctor": {
        "id": 1,
        "firstName": "Latha",
        "lastName": "Venkataram",
        "email": "latha.venkataram@hospital.com",
        "phone": "9876543210",
        "gender": "female",
        "specialization": "Obstetrics and Gynecology"
    },
    "appointmentSlot": {
        "date": "2025-10-25T00:00:00.000Z",
        "slot": {
            "id": 1,
            "startTime": "09:00",
            "endTime": "10:00"
        }
    },
    "paymentStatus": "PENDING",
    "status": "TENTATIVE",
    "consultationSpecialty": {
        "value": "OBGYN",
        "label": "Obstetrics and Gynecology"
    },
    "reason": "Routine checkup",
    "symptoms": "Mild headache",
    "creator": {
        "id": 18,
        "firstName": "Admin",
        "lastName": "User",
        "email": "admin@hospital.com",
        "phone": "9876543227",
        "gender": "male"
    },
    "createdAt": "2025-10-20T10:00:00.000Z",
    "updater": {
        "id": 18,
        "firstName": "Admin",
        "lastName": "User",
        "email": "admin@hospital.com",
        "phone": "9876543227",
        "gender": "male"
    },
    "updatedAt": "2025-10-20T10:00:00.000Z"
};
