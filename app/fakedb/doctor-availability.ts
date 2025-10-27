export const doctorAvailabilityJson = [
    {
        "id": 1,
        "daysOfWeek": ["monday", "wednesday", "friday"],
        "startTime": { "hours": 9, "minutes": 0 },
        "endTime": { "hours": 17, "minutes": 0 },
        "slotDuration": 30,
        "breakSlots": [
            {
                "dayOfWeek": "monday",
                "slots": [
                    { "startTime": { "hours": 12, "minutes": 0 }, "endTime": { "hours": 13, "minutes": 0 }, "label": "Lunch Break" }
                ]
            },
            {
                "dayOfWeek": "wednesday",
                "slots": [
                    { "startTime": { "hours": 12, "minutes": 30 }, "endTime": { "hours": 13, "minutes": 30 }, "label": "Lunch Break" }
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
        "daysOfWeek": ["tuesday", "thursday"],
        "startTime": { "hours": 8, "minutes": 30 },
        "endTime": { "hours": 16, "minutes": 30 },
        "slotDuration": 45,
        "breakSlots": [
            {
                "dayOfWeek": "tuesday",
                "slots": [
                    { "startTime": { "hours": 11, "minutes": 30 }, "endTime": { "hours": 12, "minutes": 0 }, "label": "Coffee Break" },
                    { "startTime": { "hours": 14, "minutes": 0 }, "endTime": { "hours": 14, "minutes": 30 }, "label": "Short Break" }
                ]
            }
        ],
        "isRecurring": true,
        "effectiveFrom": "2025-02-01",
        "effectiveTo": "2025-11-30",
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
        "daysOfWeek": ["saturday"],
        "startTime": { "hours": 10, "minutes": 0 },
        "endTime": { "hours": 14, "minutes": 0 },
        "slotDuration": 60,
        "breakSlots": [],
        "isRecurring": false,
        "effectiveFrom": "2025-10-01",
        "effectiveTo": "2025-10-31",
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
        "daysOfWeek": ["monday", "tuesday", "wednesday", "thursday", "friday"],
        "startTime": { "hours": 9, "minutes": 0 },
        "endTime": { "hours": 18, "minutes": 0 },
        "slotDuration": 20,
        "breakSlots": [
            {
                "dayOfWeek": "monday",
                "slots": [
                    { "startTime": { "hours": 13, "minutes": 0 }, "endTime": { "hours": 13, "minutes": 30 }, "label": "Lunch" }
                ]
            },
            {
                "dayOfWeek": "wednesday",
                "slots": [
                    { "startTime": { "hours": 15, "minutes": 0 }, "endTime": { "hours": 15, "minutes": 15 }, "label": "Tea Break" }
                ]
            }
        ],
        "isRecurring": true,
        "effectiveFrom": "2025-03-01",
        "effectiveTo": "2025-12-31",
        "isActive": false,
        "createdAt": "2025-12-01T11:00:00.000Z",
        "creator": {
            "id": 1,
            "email": "admin@clinic.com",
            "firstName": "Admin",
            "lastName": "Admin"
        },
        "updatedAt": "2025-12-01T11:00:00.000Z",
        "updater": {
            "id": 1,
            "email": "admin@clinic.com",
            "firstName": "Admin",
            "lastName": "Admin"
        }
    },
    {
        "id": 5,
        "daysOfWeek": ["sunday"],
        "startTime": { "hours": 11, "minutes": 0 },
        "endTime": { "hours": 15, "minutes": 0 },
        "slotDuration": 30,
        "breakSlots": [],
        "isRecurring": false,
        "effectiveFrom": "2025-11-01",
        "effectiveTo": "2025-11-30",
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
