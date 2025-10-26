export const appointmentListJson = [
    {
        "id": 1,
        "code": "APT001",
        "patient": {
            "id": 1,
            "name": "John Doe",
            "photoUrl": null
        },
        "doctor": {
            "id": 1,
            "firstName": "Latha",
            "lastName": "Venkataram",
            "email": "latha.venkataram@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-46.png"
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
        "payment": {
            "subtotal": 500,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 90,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 590,
            "paymentAttempts": [],
            "successfulPaymentItem": null
        },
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
    },
    {
        "id": 2,
        "code": "APT002",
        "patient": {
            "id": 2,
            "name": "Jane Smith",
            "photoUrl": null
        },
        "doctor": {
            "id": 2,
            "firstName": "Shreelakshmi",
            "lastName": "G",
            "email": "shreelakshmi.g@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-47.png"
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
        "payment": {
            "subtotal": 700,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 126,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 826,
            "paymentAttempts": [
                {
                    "id": "attempt_001",
                    "paymentMethod": "CARD",
                    "amount": 826,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251026_001",
                    "attemptedAt": "2025-10-21T11:15:00.000Z",
                    "completedAt": "2025-10-21T11:16:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_001",
                "paymentMethod": "CARD",
                "amount": 826,
                "status": "SUCCESS",
                "transactionId": "TXN_20251026_001",
                "attemptedAt": "2025-10-21T11:15:00.000Z",
                "completedAt": "2025-10-21T11:16:00.000Z"
            }
        },
        "status": "CONFIRMED",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "Follow-up consultation",
        "symptoms": "Nausea and fatigue",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-10-21T11:00:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-10-21T11:00:00.000Z"
    },
    {
        "id": 3,
        "code": "APT003",
        "patient": {
            "id": 3,
            "name": "Alice Johnson",
            "photoUrl": null
        },
        "doctor": {
            "id": 3,
            "firstName": "Vinutha",
            "lastName": "G",
            "email": "vinutha.g@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-48.png"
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
        "payment": {
            "subtotal": 650,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 117,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 767,
            "paymentAttempts": [
                {
                    "id": "attempt_002",
                    "paymentMethod": "UPI",
                    "amount": 767,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251027_002",
                    "attemptedAt": "2025-10-22T12:10:00.000Z",
                    "completedAt": "2025-10-22T12:11:00.000Z"
                },
                {
                    "id": "refund_001",
                    "paymentMethod": "REFUND",
                    "amount": 767,
                    "status": "SUCCESS",
                    "transactionId": "REF_20251027_001",
                    "attemptedAt": "2025-10-22T14:30:00.000Z",
                    "completedAt": "2025-10-22T14:31:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_002",
                "paymentMethod": "UPI",
                "amount": 767,
                "status": "SUCCESS",
                "transactionId": "TXN_20251027_002",
                "attemptedAt": "2025-10-22T12:10:00.000Z",
                "completedAt": "2025-10-22T12:11:00.000Z"
            }
        },
        "status": "CANCELLED",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "Prenatal check",
        "symptoms": "Back pain",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-10-22T12:00:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-10-22T12:00:00.000Z"
    },
    {
        "id": 4,
        "code": "APT004",
        "patient": {
            "id": 4,
            "name": "Bob Brown",
            "photoUrl": null
        },
        "doctor": {
            "id": 4,
            "firstName": "Srimathy",
            "lastName": "Raman",
            "email": "srimathy.raman@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-49.png"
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
        "payment": {
            "subtotal": 750,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 135,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 885,
            "paymentAttempts": [
                {
                    "id": "attempt_003",
                    "paymentMethod": "CARD",
                    "amount": 885,
                    "status": "FAILED",
                    "transactionId": null,
                    "attemptedAt": "2025-10-23T13:20:00.000Z",
                    "completedAt": null
                }
            ],
            "successfulPaymentItem": null
        },
        "status": "TENTATIVE",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "Gynecological exam",
        "symptoms": "Irregular periods",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-10-23T13:00:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-10-23T13:00:00.000Z"
    },
    {
        "id": 5,
        "code": "APT005",
        "patient": {
            "id": 5,
            "name": "Charlie Davis",
            "photoUrl": null
        },
        "doctor": {
            "id": 5,
            "firstName": "Saritha",
            "lastName": "Mudium",
            "email": "saritha.mudium@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-52.png"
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
        "payment": {
            "subtotal": 680,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 122.4,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 802.4,
            "paymentAttempts": [
                {
                    "id": "attempt_004",
                    "paymentMethod": "NET_BANKING",
                    "amount": 802.4,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251029_004",
                    "attemptedAt": "2025-10-24T14:05:00.000Z",
                    "completedAt": "2025-10-24T14:07:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_004",
                "paymentMethod": "NET_BANKING",
                "amount": 802.4,
                "status": "SUCCESS",
                "transactionId": "TXN_20251029_004",
                "attemptedAt": "2025-10-24T14:05:00.000Z",
                "completedAt": "2025-10-24T14:07:00.000Z"
            }
        },
        "status": "COMPLETED",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "Postnatal check",
        "symptoms": "Sleep issues",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-10-24T14:00:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-10-24T14:00:00.000Z"
    },
    {
        "id": 6,
        "code": "APT006",
        "patient": {
            "id": 6,
            "name": "David Wilson",
            "photoUrl": null
        },
        "doctor": {
            "id": 6,
            "firstName": "Prakruthi",
            "lastName": "K.P.",
            "email": "prakruthi.kp@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-53.png"
        },
        "appointmentSlot": {
            "date": "2025-10-30T00:00:00.000Z",
            "slot": {
                "id": 1,
                "startTime": "09:30",
                "endTime": "10:30"
            }
        },
        "paymentStatus": "PENDING",
        "payment": {
            "subtotal": 720,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 129.6,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 849.6,
            "paymentAttempts": [],
            "successfulPaymentItem": null
        },
        "status": "CONFIRMED",
        "consultationSpecialty": {
            "value": "gynecology",
            "label": "Gynecology"
        },
        "reason": "Annual wellness exam",
        "symptoms": "None",
        "creator": {
            "id": 19,
            "firstName": "Receptionist",
            "lastName": "One",
            "email": "receptionist1@hospital.com",
            "phone": "9876543228",
            "gender": "female"
        },
        "createdAt": "2025-10-25T09:00:00.000Z",
        "updater": {
            "id": 19,
            "firstName": "Receptionist",
            "lastName": "One",
            "email": "receptionist1@hospital.com",
            "phone": "9876543228",
            "gender": "female"
        },
        "updatedAt": "2025-10-25T09:00:00.000Z"
    },
    {
        "id": 7,
        "code": "APT007",
        "patient": {
            "id": 7,
            "name": "Emma Garcia",
            "photoUrl": null
        },
        "doctor": {
            "id": 7,
            "firstName": "Reena",
            "lastName": "Lethicia",
            "email": "reena.lethicia@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-54.png"
        },
        "appointmentSlot": {
            "date": "2025-10-31T00:00:00.000Z",
            "slot": {
                "id": 2,
                "startTime": "14:30",
                "endTime": "15:30"
            }
        },
        "paymentStatus": "COMPLETED",
        "payment": {
            "subtotal": 690,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 124.2,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 814.2,
            "paymentAttempts": [
                {
                    "id": "attempt_005",
                    "paymentMethod": "WALLET",
                    "amount": 814.2,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251031_005",
                    "attemptedAt": "2025-10-26T10:45:00.000Z",
                    "completedAt": "2025-10-26T10:46:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_005",
                "paymentMethod": "WALLET",
                "amount": 814.2,
                "status": "SUCCESS",
                "transactionId": "TXN_20251031_005",
                "attemptedAt": "2025-10-26T10:45:00.000Z",
                "completedAt": "2025-10-26T10:46:00.000Z"
            }
        },
        "status": "COMPLETED",
        "consultationSpecialty": {
            "value": "obstetric",
            "label": "Obstetric"
        },
        "reason": "First trimester screening",
        "symptoms": "Morning sickness",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-10-26T10:30:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-10-31T15:45:00.000Z"
    },
    {
        "id": 8,
        "code": "APT008",
        "patient": {
            "id": 8,
            "name": "Frank Miller",
            "photoUrl": null
        },
        "doctor": {
            "id": 16,
            "firstName": "Sai Keerthana",
            "lastName": "Setty",
            "email": "sai.keerthana@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-60.png"
        },
        "appointmentSlot": {
            "date": "2025-11-01T00:00:00.000Z",
            "slot": {
                "id": 3,
                "startTime": "10:00",
                "endTime": "11:00"
            }
        },
        "paymentStatus": "PENDING",
        "payment": {
            "subtotal": 400,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 72,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 472,
            "paymentAttempts": [
                {
                    "id": "attempt_006",
                    "paymentMethod": "CARD",
                    "amount": 472,
                    "status": "PENDING",
                    "transactionId": null,
                    "attemptedAt": "2025-10-27T11:30:00.000Z",
                    "completedAt": null
                }
            ],
            "successfulPaymentItem": null
        },
        "status": "TENTATIVE",
        "consultationSpecialty": {
            "value": "physiotherapy",
            "label": "Physiotherapy"
        },
        "reason": "Sports injury rehabilitation",
        "symptoms": "Knee pain",
        "creator": {
            "id": 20,
            "firstName": "Nurse",
            "lastName": "Assistant",
            "email": "nurse@hospital.com",
            "phone": "9876543229",
            "gender": "female"
        },
        "createdAt": "2025-10-27T11:15:00.000Z",
        "updater": {
            "id": 20,
            "firstName": "Nurse",
            "lastName": "Assistant",
            "email": "nurse@hospital.com",
            "phone": "9876543229",
            "gender": "female"
        },
        "updatedAt": "2025-10-27T11:15:00.000Z"
    },
    {
        "id": 9,
        "code": "APT009",
        "patient": {
            "id": 9,
            "name": "Grace Lee",
            "photoUrl": null
        },
        "doctor": {
            "id": 8,
            "firstName": "Neelam",
            "lastName": "Saraswat",
            "email": "neelam.saraswat@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-55.png"
        },
        "appointmentSlot": {
            "date": "2025-11-02T00:00:00.000Z",
            "slot": {
                "id": 4,
                "startTime": "15:00",
                "endTime": "16:00"
            }
        },
        "paymentStatus": "COMPLETED",
        "payment": {
            "subtotal": 730,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 131.4,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 861.4,
            "paymentAttempts": [
                {
                    "id": "attempt_007",
                    "paymentMethod": "UPI",
                    "amount": 861.4,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251102_007",
                    "attemptedAt": "2025-10-28T12:15:00.000Z",
                    "completedAt": "2025-10-28T12:16:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_007",
                "paymentMethod": "UPI",
                "amount": 861.4,
                "status": "SUCCESS",
                "transactionId": "TXN_20251102_007",
                "attemptedAt": "2025-10-28T12:15:00.000Z",
                "completedAt": "2025-10-28T12:16:00.000Z"
            }
        },
        "status": "CONFIRMED",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "Contraception consultation",
        "symptoms": "None",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-10-28T12:00:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-10-28T12:00:00.000Z"
    },
    {
        "id": 10,
        "code": "APT010",
        "patient": {
            "id": 10,
            "name": "Henry Taylor",
            "photoUrl": null
        },
        "doctor": {
            "id": 9,
            "firstName": "Bhargavi",
            "lastName": "Brahmakal",
            "email": "bhargavi.brahmakal@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-56.png"
        },
        "appointmentSlot": {
            "date": "2025-11-03T00:00:00.000Z",
            "slot": {
                "id": 5,
                "startTime": "11:30",
                "endTime": "12:30"
            }
        },
        "paymentStatus": "REFUNDED",
        "payment": {
            "subtotal": 710,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 127.8,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 837.8,
            "paymentAttempts": [
                {
                    "id": "attempt_008",
                    "paymentMethod": "CARD",
                    "amount": 837.8,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251103_008",
                    "attemptedAt": "2025-10-29T13:45:00.000Z",
                    "completedAt": "2025-10-29T13:46:00.000Z"
                },
                {
                    "id": "refund_002",
                    "paymentMethod": "REFUND",
                    "amount": 837.8,
                    "status": "SUCCESS",
                    "transactionId": "REF_20251103_002",
                    "attemptedAt": "2025-11-01T09:15:00.000Z",
                    "completedAt": "2025-11-01T09:16:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_008",
                "paymentMethod": "CARD",
                "amount": 837.8,
                "status": "SUCCESS",
                "transactionId": "TXN_20251103_008",
                "attemptedAt": "2025-10-29T13:45:00.000Z",
                "completedAt": "2025-10-29T13:46:00.000Z"
            }
        },
        "status": "CANCELLED",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "Fertility consultation",
        "symptoms": "Difficulty conceiving",
        "creator": {
            "id": 19,
            "firstName": "Receptionist",
            "lastName": "One",
            "email": "receptionist1@hospital.com",
            "phone": "9876543228",
            "gender": "female"
        },
        "createdAt": "2025-10-29T13:30:00.000Z",
        "updater": {
            "id": 19,
            "firstName": "Receptionist",
            "lastName": "One",
            "email": "receptionist1@hospital.com",
            "phone": "9876543228",
            "gender": "female"
        },
        "updatedAt": "2025-11-01T09:00:00.000Z"
    },
    {
        "id": 11,
        "code": "APT011",
        "patient": {
            "id": 11,
            "name": "Ivy Chen",
            "photoUrl": null
        },
        "doctor": {
            "id": 10,
            "firstName": "Padmaja",
            "lastName": "T.J.",
            "email": "padmaja.tj@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-57.png"
        },
        "appointmentSlot": {
            "date": "2025-11-04T00:00:00.000Z",
            "slot": {
                "id": 1,
                "startTime": "09:00",
                "endTime": "10:00"
            }
        },
        "paymentStatus": "COMPLETED",
        "payment": {
            "subtotal": 660,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 118.8,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 778.8,
            "paymentAttempts": [
                {
                    "id": "attempt_009",
                    "paymentMethod": "NET_BANKING",
                    "amount": 778.8,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251104_009",
                    "attemptedAt": "2025-10-30T14:20:00.000Z",
                    "completedAt": "2025-10-30T14:22:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_009",
                "paymentMethod": "NET_BANKING",
                "amount": 778.8,
                "status": "SUCCESS",
                "transactionId": "TXN_20251104_009",
                "attemptedAt": "2025-10-30T14:20:00.000Z",
                "completedAt": "2025-10-30T14:22:00.000Z"
            }
        },
        "status": "COMPLETED",
        "consultationSpecialty": {
            "value": "gynecology",
            "label": "Gynecology"
        },
        "reason": "Menopause management",
        "symptoms": "Hot flashes",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-10-30T14:00:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-11-04T10:15:00.000Z"
    },
    {
        "id": 12,
        "code": "APT012",
        "patient": {
            "id": 12,
            "name": "Jack Rodriguez",
            "photoUrl": null
        },
        "doctor": {
            "id": 11,
            "firstName": "Ashwini",
            "lastName": "J A",
            "email": "ashwini.ja@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-58.png"
        },
        "appointmentSlot": {
            "date": "2025-11-05T00:00:00.000Z",
            "slot": {
                "id": 2,
                "startTime": "10:30",
                "endTime": "11:30"
            }
        },
        "paymentStatus": "PENDING",
        "payment": {
            "subtotal": 500,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 90,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 590,
            "paymentAttempts": [
                {
                    "id": "attempt_010",
                    "paymentMethod": "CREDIT_CARD",
                    "amount": 590,
                    "status": "FAILED",
                    "transactionId": "TXN_20251105_010",
                    "attemptedAt": "2025-10-31T15:00:00.000Z",
                    "completedAt": null,
                    "failureReason": "Card declined"
                },
                {
                    "id": "attempt_011",
                    "paymentMethod": "UPI",
                    "amount": 590,
                    "status": "PENDING",
                    "transactionId": "TXN_20251105_011",
                    "attemptedAt": "2025-10-31T15:05:00.000Z",
                    "completedAt": null
                }
            ],
            "successfulPaymentItem": null
        },
        "status": "CONFIRMED",
        "consultationSpecialty": {
            "value": "obstetric",
            "label": "Obstetric"
        },
        "reason": "Second trimester ultrasound",
        "symptoms": "None",
        "creator": {
            "id": 20,
            "firstName": "Nurse",
            "lastName": "Assistant",
            "email": "nurse@hospital.com",
            "phone": "9876543229",
            "gender": "female"
        },
        "createdAt": "2025-10-31T15:30:00.000Z",
        "updater": {
            "id": 20,
            "firstName": "Nurse",
            "lastName": "Assistant",
            "email": "nurse@hospital.com",
            "phone": "9876543229",
            "gender": "female"
        },
        "updatedAt": "2025-10-31T15:30:00.000Z"
    },
    {
        "id": 13,
        "code": "APT013",
        "patient": {
            "id": 13,
            "name": "Karen Martinez",
            "photoUrl": null
        },
        "doctor": {
            "id": 12,
            "firstName": "Ramya",
            "lastName": "Priya",
            "email": "ramya.priya@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-59.png"
        },
        "appointmentSlot": {
            "date": "2025-11-06T00:00:00.000Z",
            "slot": {
                "id": 3,
                "startTime": "14:00",
                "endTime": "15:00"
            }
        },
        "paymentStatus": "COMPLETED",
        "payment": {
            "subtotal": 650,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 117,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 767,
            "paymentAttempts": [
                {
                    "id": "attempt_012",
                    "paymentMethod": "WALLET",
                    "amount": 767,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251106_012",
                    "attemptedAt": "2025-11-01T08:30:00.000Z",
                    "completedAt": "2025-11-01T08:31:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_012",
                "paymentMethod": "WALLET",
                "amount": 767,
                "status": "SUCCESS",
                "transactionId": "TXN_20251106_012",
                "attemptedAt": "2025-11-01T08:30:00.000Z",
                "completedAt": "2025-11-01T08:31:00.000Z"
            }
        },
        "status": "TENTATIVE",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "HPV vaccination",
        "symptoms": "None",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-11-01T08:00:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-11-01T08:00:00.000Z"
    },
    {
        "id": 14,
        "code": "APT014",
        "patient": {
            "id": 14,
            "name": "Liam Anderson",
            "photoUrl": null
        },
        "doctor": {
            "id": 17,
            "firstName": "Varsha V",
            "lastName": "Kumar",
            "email": "varsha.kumar@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-3.png"
        },
        "appointmentSlot": {
            "date": "2025-11-07T00:00:00.000Z",
            "slot": {
                "id": 4,
                "startTime": "15:30",
                "endTime": "16:30"
            }
        },
        "paymentStatus": "PENDING",
        "payment": {
            "subtotal": 450,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 81,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 531,
            "paymentAttempts": [
                {
                    "id": "attempt_013",
                    "paymentMethod": "CARD",
                    "amount": 531,
                    "status": "PENDING",
                    "transactionId": null,
                    "attemptedAt": "2025-11-02T10:00:00.000Z",
                    "completedAt": null
                }
            ],
            "successfulPaymentItem": null
        },
        "status": "CONFIRMED",
        "consultationSpecialty": {
            "value": "physiotherapy",
            "label": "Physiotherapy"
        },
        "reason": "Post-surgery rehabilitation",
        "symptoms": "Limited mobility",
        "creator": {
            "id": 19,
            "firstName": "Receptionist",
            "lastName": "One",
            "email": "receptionist1@hospital.com",
            "phone": "9876543228",
            "gender": "female"
        },
        "createdAt": "2025-11-02T09:30:00.000Z",
        "updater": {
            "id": 19,
            "firstName": "Receptionist",
            "lastName": "One",
            "email": "receptionist1@hospital.com",
            "phone": "9876543228",
            "gender": "female"
        },
        "updatedAt": "2025-11-02T09:30:00.000Z"
    },
    {
        "id": 15,
        "code": "APT015",
        "patient": {
            "id": 15,
            "name": "Mia Thompson",
            "photoUrl": null
        },
        "doctor": {
            "id": 13,
            "firstName": "Vinita",
            "lastName": "Udupa",
            "email": "vinita.udupa@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner.png"
        },
        "appointmentSlot": {
            "date": "2025-11-08T00:00:00.000Z",
            "slot": {
                "id": 5,
                "startTime": "11:00",
                "endTime": "12:00"
            }
        },
        "paymentStatus": "COMPLETED",
        "payment": {
            "subtotal": 800,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 144,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 944,
            "paymentAttempts": [
                {
                    "id": "attempt_014",
                    "paymentMethod": "NET_BANKING",
                    "amount": 944,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251108_014",
                    "attemptedAt": "2025-11-03T11:15:00.000Z",
                    "completedAt": "2025-11-03T11:17:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_014",
                "paymentMethod": "NET_BANKING",
                "amount": 944,
                "status": "SUCCESS",
                "transactionId": "TXN_20251108_014",
                "attemptedAt": "2025-11-03T11:15:00.000Z",
                "completedAt": "2025-11-03T11:17:00.000Z"
            }
        },
        "status": "COMPLETED",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "High-risk pregnancy monitoring",
        "symptoms": "Gestational diabetes",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-11-03T10:45:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-11-08T12:15:00.000Z"
    },
    {
        "id": 16,
        "code": "APT016",
        "patient": {
            "id": 16,
            "name": "Noah White",
            "photoUrl": null
        },
        "doctor": {
            "id": 14,
            "firstName": "Ashwitha",
            "lastName": "Gundmi",
            "email": "ashwitha.gundmi@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-1.png"
        },
        "appointmentSlot": {
            "date": "2025-11-09T00:00:00.000Z",
            "slot": {
                "id": 1,
                "startTime": "09:30",
                "endTime": "10:30"
            }
        },
        "paymentStatus": "REFUNDED",
        "payment": {
            "subtotal": 550,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 99,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 649,
            "paymentAttempts": [
                {
                    "id": "attempt_015",
                    "paymentMethod": "UPI",
                    "amount": 649,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251109_015",
                    "attemptedAt": "2025-11-04T11:45:00.000Z",
                    "completedAt": "2025-11-04T11:46:00.000Z"
                },
                {
                    "id": "refund_003",
                    "paymentMethod": "REFUND",
                    "amount": 649,
                    "status": "SUCCESS",
                    "transactionId": "REF_20251109_003",
                    "attemptedAt": "2025-11-07T14:30:00.000Z",
                    "completedAt": "2025-11-07T14:31:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_015",
                "paymentMethod": "UPI",
                "amount": 649,
                "status": "SUCCESS",
                "transactionId": "TXN_20251109_015",
                "attemptedAt": "2025-11-04T11:45:00.000Z",
                "completedAt": "2025-11-04T11:46:00.000Z"
            }
        },
        "status": "CANCELLED",
        "consultationSpecialty": {
            "value": "gynecology",
            "label": "Gynecology"
        },
        "reason": "Endometriosis evaluation",
        "symptoms": "Pelvic pain",
        "creator": {
            "id": 20,
            "firstName": "Nurse",
            "lastName": "Assistant",
            "email": "nurse@hospital.com",
            "phone": "9876543229",
            "gender": "female"
        },
        "createdAt": "2025-11-04T11:20:00.000Z",
        "updater": {
            "id": 20,
            "firstName": "Nurse",
            "lastName": "Assistant",
            "email": "nurse@hospital.com",
            "phone": "9876543229",
            "gender": "female"
        },
        "updatedAt": "2025-11-07T14:00:00.000Z"
    },
    {
        "id": 17,
        "code": "APT017",
        "patient": {
            "id": 17,
            "name": "Olivia Davis",
            "photoUrl": null
        },
        "doctor": {
            "id": 15,
            "firstName": "Sowmya",
            "lastName": "Sadanandappa",
            "email": "sowmya.sadanandappa@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/08/WMN-Website-Banner-2.png"
        },
        "appointmentSlot": {
            "date": "2025-11-10T00:00:00.000Z",
            "slot": {
                "id": 2,
                "startTime": "13:00",
                "endTime": "14:00"
            }
        },
        "paymentStatus": "PENDING",
        "payment": {
            "subtotal": 600,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 108,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 708,
            "paymentAttempts": [
                {
                    "id": "attempt_016",
                    "paymentMethod": "CREDIT_CARD",
                    "amount": 708,
                    "status": "PENDING",
                    "transactionId": null,
                    "attemptedAt": "2025-11-05T12:30:00.000Z",
                    "completedAt": null
                }
            ],
            "successfulPaymentItem": null
        },
        "status": "TENTATIVE",
        "consultationSpecialty": {
            "value": "obstetric",
            "label": "Obstetric"
        },
        "reason": "Third trimester checkup",
        "symptoms": "Swelling in feet",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-11-05T12:10:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-11-05T12:10:00.000Z"
    },
    {
        "id": 18,
        "code": "APT018",
        "patient": {
            "id": 18,
            "name": "Parker Johnson",
            "photoUrl": null
        },
        "doctor": {
            "id": 1,
            "firstName": "Latha",
            "lastName": "Venkataram",
            "email": "latha.venkataram@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-46.png"
        },
        "appointmentSlot": {
            "date": "2025-11-11T00:00:00.000Z",
            "slot": {
                "id": 3,
                "startTime": "14:30",
                "endTime": "15:30"
            }
        },
        "paymentStatus": "COMPLETED",
        "payment": {
            "subtotal": 750,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 135,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 885,
            "paymentAttempts": [
                {
                    "id": "attempt_017",
                    "paymentMethod": "WALLET",
                    "amount": 885,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251111_017",
                    "attemptedAt": "2025-11-06T14:15:00.000Z",
                    "completedAt": "2025-11-06T14:16:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_017",
                "paymentMethod": "WALLET",
                "amount": 885,
                "status": "SUCCESS",
                "transactionId": "TXN_20251111_017",
                "attemptedAt": "2025-11-06T14:15:00.000Z",
                "completedAt": "2025-11-06T14:16:00.000Z"
            }
        },
        "status": "CONFIRMED",
        "consultationSpecialty": {
            "value": "OBGYN",
            "label": "Obstetrics and Gynecology"
        },
        "reason": "Family planning discussion",
        "symptoms": "None",
        "creator": {
            "id": 19,
            "firstName": "Receptionist",
            "lastName": "One",
            "email": "receptionist1@hospital.com",
            "phone": "9876543228",
            "gender": "female"
        },
        "createdAt": "2025-11-06T13:45:00.000Z",
        "updater": {
            "id": 19,
            "firstName": "Receptionist",
            "lastName": "One",
            "email": "receptionist1@hospital.com",
            "phone": "9876543228",
            "gender": "female"
        },
        "updatedAt": "2025-11-06T13:45:00.000Z"
    },
    {
        "id": 19,
        "code": "APT019",
        "patient": {
            "id": 19,
            "name": "Quinn Wilson",
            "photoUrl": null
        },
        "doctor": {
            "id": 2,
            "firstName": "Shreelakshmi",
            "lastName": "G",
            "email": "shreelakshmi.g@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-47.png"
        },
        "appointmentSlot": {
            "date": "2025-11-12T00:00:00.000Z",
            "slot": {
                "id": 4,
                "startTime": "16:00",
                "endTime": "17:00"
            }
        },
        "paymentStatus": "PENDING",
        "payment": {
            "subtotal": 520,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 93.6,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 613.6,
            "paymentAttempts": [
                {
                    "id": "attempt_018",
                    "paymentMethod": "UPI",
                    "amount": 613.6,
                    "status": "PENDING",
                    "transactionId": null,
                    "attemptedAt": "2025-11-07T14:45:00.000Z",
                    "completedAt": null
                }
            ],
            "successfulPaymentItem": null
        },
        "status": "COMPLETED",
        "consultationSpecialty": {
            "value": "gynecology",
            "label": "Gynecology"
        },
        "reason": "Abnormal pap smear follow-up",
        "symptoms": "None",
        "creator": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "createdAt": "2025-11-07T14:20:00.000Z",
        "updater": {
            "id": 18,
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@hospital.com",
            "phone": "9876543227",
            "gender": "male"
        },
        "updatedAt": "2025-11-12T17:10:00.000Z"
    },
    {
        "id": 20,
        "code": "APT020",
        "patient": {
            "id": 20,
            "name": "Riley Brown",
            "photoUrl": null
        },
        "doctor": {
            "id": 16,
            "firstName": "Sai Keerthana",
            "lastName": "Setty",
            "email": "sai.keerthana@hospital.com",
            "photoUrl": "https://wmnhealthcareservices.com/wp-content/uploads/2025/06/WMN-Website-Banner-60.png"
        },
        "appointmentSlot": {
            "date": "2025-11-13T00:00:00.000Z",
            "slot": {
                "id": 5,
                "startTime": "10:00",
                "endTime": "11:00"
            }
        },
        "paymentStatus": "COMPLETED",
        "payment": {
            "subtotal": 480,
            "taxDetails": {
                "label": "GST",
                "percentage": 18,
                "taxItems": [
                    {
                        "code": "GST",
                        "label": "GST 18%",
                        "amount": 86.4,
                        "percentage": 18
                    }
                ]
            },
            "totalAmount": 566.4,
            "paymentAttempts": [
                {
                    "id": "attempt_019",
                    "paymentMethod": "NET_BANKING",
                    "amount": 566.4,
                    "status": "SUCCESS",
                    "transactionId": "TXN_20251113_019",
                    "attemptedAt": "2025-11-08T16:20:00.000Z",
                    "completedAt": "2025-11-08T16:22:00.000Z"
                }
            ],
            "successfulPaymentItem": {
                "id": "attempt_019",
                "paymentMethod": "NET_BANKING",
                "amount": 566.4,
                "status": "SUCCESS",
                "transactionId": "TXN_20251113_019",
                "attemptedAt": "2025-11-08T16:20:00.000Z",
                "completedAt": "2025-11-08T16:22:00.000Z"
            }
        },
        "status": "CONFIRMED",
        "consultationSpecialty": {
            "value": "physiotherapy",
            "label": "Physiotherapy"
        },
        "reason": "Chronic back pain management",
        "symptoms": "Lower back pain",
        "creator": {
            "id": 20,
            "firstName": "Nurse",
            "lastName": "Assistant",
            "email": "nurse@hospital.com",
            "phone": "9876543229",
            "gender": "female"
        },
        "createdAt": "2025-11-08T15:55:00.000Z",
        "updater": {
            "id": 20,
            "firstName": "Nurse",
            "lastName": "Assistant",
            "email": "nurse@hospital.com",
            "phone": "9876543229",
            "gender": "female"
        },
        "updatedAt": "2025-11-08T15:55:00.000Z"
    }
];

export const appointmentDetailsJson = appointmentListJson[0];
