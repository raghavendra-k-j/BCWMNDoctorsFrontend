export const doctorAvailabilityJson = [
    {
        "id": 1,
        "daysOfWeek": ["monday", "tuesday"],
        "startTime": "09:00",
        "endTime": "17:00",
        "slotDuration": 30,
        "breakSlots": [
            {
                "id": 1,
                "dayOfWeek": "monday",
                "slots": [
                    { "id": 1, "startTime": "12:00", "endTime": "13:00", "label": "Lunch Break" }
                ]
            },
            {
                "id": 2,
                "dayOfWeek": "tuesday",
                "slots": [
                    { "id": 2, "startTime": "12:30", "endTime": "13:30", "label": "Lunch Break" }
                ]
            }
        ],
        "isRecurring": true,
        "effectiveFrom": "2025-01-01",
        "effectiveTo": "2025-12-31",
        "isActive": true,
        "createdAt": "2025-10-15T10:00:00.000Z",
        "creator": {
            "id": 1,
            "email": "admin@clinic.com",
            "firstName": "Admin",
            "lastName": "User"
        },
        "updatedAt": "2025-10-15T10:00:00.000Z",
        "updater": {
            "id": 1,
            "email": "admin@clinic.com",
            "firstName": "Admin",
            "lastName": "User"
        }
    },
    {
        "id": 2,
        "daysOfWeek": ["wednesday", "thursday"],
        "startTime": "08:30",
        "endTime": "16:30",
        "slotDuration": 45,
        "breakSlots": [
            {
                "id": 3,
                "dayOfWeek": "wednesday",
                "slots": [
                    { "id": 3, "startTime": "11:30", "endTime": "12:00", "label": "Coffee Break" },
                    { "id": 4, "startTime": "14:00", "endTime": "14:30", "label": "Short Break" }
                ]
            },
            {
                "id": 4,
                "dayOfWeek": "thursday",
                "slots": [
                    { "id": 5, "startTime": "11:30", "endTime": "12:00", "label": "Coffee Break" }
                ]
            }
        ],
        "isRecurring": true,
        "effectiveFrom": "2025-01-01",
        "effectiveTo": "2025-12-31",
        "isActive": true,
        "createdAt": "2025-10-20T14:30:00.000Z",
        "creator": {
            "id": 1,
            "email": "admin@clinic.com",
            "firstName": "Admin",
            "lastName": "User"
        },
        "updatedAt": "2025-10-20T14:30:00.000Z",
        "updater": {
            "id": 1,
            "email": "admin@clinic.com",
            "firstName": "Admin",
            "lastName": "User"
        }
    },
    {
        "id": 3,
        "daysOfWeek": ["friday", "saturday"],
        "startTime": "10:00",
        "endTime": "14:00",
        "slotDuration": 60,
        "breakSlots": [
            {
                "id": 5,
                "dayOfWeek": "friday",
                "slots": [
                    { "id": 6, "startTime": "12:00", "endTime": "12:30", "label": "Lunch Break" }
                ]
            }
        ],
        "isRecurring": false,
        "effectiveFrom": "2025-01-01",
        "effectiveTo": "2025-12-31",
        "isActive": true,
        "createdAt": "2025-10-28T09:15:00.000Z",
        "creator": {
            "id": 2,
            "email": "manager@clinic.com",
            "firstName": "Clinic",
            "lastName": "Manager"
        },
        "updatedAt": "2025-10-28T09:15:00.000Z",
        "updater": {
            "id": 2,
            "email": "manager@clinic.com",
            "firstName": "Clinic",
            "lastName": "Manager"
        }
    },
    {
        "id": 4,
        "daysOfWeek": ["sunday"],
        "startTime": "11:00",
        "endTime": "15:00",
        "slotDuration": 30,
        "breakSlots": [],
        "isRecurring": false,
        "effectiveFrom": "2025-01-01",
        "effectiveTo": "2025-12-31",
        "isActive": true,
        "createdAt": "2025-11-10T16:45:00.000Z",
        "creator": {
            "id": 2,
            "email": "manager@clinic.com",
            "firstName": "Clinic",
            "lastName": "Manager"
        },
        "updatedAt": "2025-11-10T16:45:00.000Z",
        "updater": {
            "id": 2,
            "email": "manager@clinic.com",
            "firstName": "Clinic",
            "lastName": "Manager"
        }
    }
];
