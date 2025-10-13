// src/components/data/doctors.ts

import type { isSaturday, isThursday } from "date-fns";

export interface Doctor {
  id: number;
  name: string;
  slots: Record<string, string[]>; 
  counsulationFee?: number;
  discount?: number;
}

export const doctors: Doctor[] = [
  {
    id: 1,
    name: "Dr. Richard James",
    slots: {
        Monday: ["9:00 AM", "11:00 AM"],
        Wednesday: ["9:00 AM", "11:00 AM"],
        Friday: ["9:00 AM", "11:00 AM"],
      },
      counsulationFee: 500,
      discount: 50,
    },
  {
    id: 2,
    name: "Dr. Emily Larson",
    slots: {
      Monday: ["10:00 AM", "11:00 AM"],
      Tuesday: ["1:00 PM", "2:00 PM"],
      Saturday: ["1:00 PM", "2:00 PM"],
    },
    counsulationFee: 400,
    discount: 100,
  },
  {
    id: 3,
    name: "Dr. Sarah Patel",
    slots: {
      Monday: ["12:00 AM", "1:00 AM"],
      Tuesday: ["3:00 PM", "4:00 PM"],
      Thursday: ["1:00 PM", "2:00 PM"],
    },
    counsulationFee: 350,
    discount: 120,
  },
  {
    id: 4,
    name: "Dr. Christopher Lee",
    slots: {
      Monday: ["9:00 AM", "10:00 AM"],
      Tuesday: ["2:00 PM", "4:00 PM"],
      Friday: ["1:00 PM", "2:00 PM"],
    },
    counsulationFee: 800,
    discount: 150,
  },
  {
    id: 5,
    name: "Dr. Mark Davis",
    slots: {
      Monday: ["5:30 AM", "6:30 AM"],
      Tuesday: ["2:00 PM", "4:00 PM"],
      Saturday: ["1:00 PM", "2:00 PM"],
    },
    counsulationFee: 600,
    discount: 200,
  },
  {
    id: 6,
    name: "Dr. Emily Carter",
    slots: {
      Monday: ["9:00 AM", "10:00 AM"],
      Tuesday: ["2:00 PM", "3:00 PM"],
    },
    counsulationFee: 800,
    discount: 350,
  },
  {
    id: 7,
    name: "Dr. Robert Johnson",
    slots: {
      Monday: ["10:30 AM", "11:30 AM"],
      Tuesday: ["1:30 PM", "2:30 PM"],
    },
    counsulationFee: 100,
    discount: 200,
  },
  {
    id: 8,
    name: "Dr. Olivia Patel",
    slots: {
      Monday: ["5:00 AM", "6:00 AM"],
      Tuesday: ["3:00 PM", "4:00 PM"],
      Saturday: ["3:00 PM", "4:00 PM"],
      Thursday: ["1:00 PM", "2:00 PM"],
      Wednesday: ["9:00 AM", "11:00 AM"],
    },
    counsulationFee: 1200,
    discount: 300,
  },
];
