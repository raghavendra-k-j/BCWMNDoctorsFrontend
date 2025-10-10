import * as React from "react";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/components/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";
import { EasyPagination } from "@/ui/components/pagination";
import { Separator } from "@/ui/components/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/components/tabs";
import { Clock, Plus, Edit, Trash2, Calendar } from "lucide-react";

const availabilityData = [
    {
        availabilityId: 1,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Monday",
        startTime: "09:00:00",
        endTime: "17:00:00",
        slotDuration: 20,
        breakSlots: '[{"start":"11:00","end":"11:20"}, {"start":"14:00","end":"14:15"}]',
        isRecurring: true,
        effectiveFrom: "2025-10-01",
        effectiveTo: "2025-12-31",
        isActive: true,
        createdBy: "U123",
        createdDate: "2025-10-01 10:30",
        updatedBy: "U456",
        updatedDate: "2025-10-02 11:45"
    },
    {
        availabilityId: 2,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Tuesday",
        startTime: "08:30:00",
        endTime: "16:30:00",
        slotDuration: 15,
        breakSlots: '[{"start":"10:30","end":"10:45"}, {"start":"13:00","end":"13:30"}, {"start":"15:30","end":"15:45"}]',
        isRecurring: true,
        effectiveFrom: "2025-09-15",
        effectiveTo: "2025-11-30",
        isActive: true,
        createdBy: "U123",
        createdDate: "2025-09-15 09:00",
        updatedBy: null,
        updatedDate: null
    },
    {
        availabilityId: 3,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Wednesday",
        startTime: "10:00:00",
        endTime: "18:00:00",
        slotDuration: 30,
        breakSlots: '[{"start":"12:00","end":"12:30"}, {"start":"15:00","end":"15:15"}]',
        isRecurring: true,
        effectiveFrom: "2025-10-01",
        effectiveTo: "2025-12-31",
        isActive: true,
        createdBy: "U123",
        createdDate: "2025-10-01 10:30",
        updatedBy: null,
        updatedDate: null
    },
    {
        availabilityId: 4,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Thursday",
        startTime: "07:00:00",
        endTime: "15:00:00",
        slotDuration: 20,
        breakSlots: '[{"start":"09:30","end":"09:45"}, {"start":"12:00","end":"12:15"}]',
        isRecurring: true,
        effectiveFrom: "2025-08-01",
        effectiveTo: "2025-10-31",
        isActive: true,
        createdBy: "U123",
        createdDate: "2025-08-01 08:00",
        updatedBy: "U789",
        updatedDate: "2025-09-20 14:20"
    },
    {
        availabilityId: 5,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Friday",
        startTime: "09:30:00",
        endTime: "17:30:00",
        slotDuration: 25,
        breakSlots: '[{"start":"11:30","end":"11:45"}, {"start":"14:30","end":"14:45"}, {"start":"16:30","end":"16:45"}]',
        isRecurring: true,
        effectiveFrom: "2025-10-01",
        effectiveTo: "2025-12-31",
        isActive: true,
        createdBy: "U123",
        createdDate: "2025-10-01 10:30",
        updatedBy: null,
        updatedDate: null
    },
    {
        availabilityId: 6,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Saturday",
        startTime: "08:00:00",
        endTime: "14:00:00",
        slotDuration: 45,
        breakSlots: '[{"start":"10:00","end":"10:15"}, {"start":"12:30","end":"12:45"}]',
        isRecurring: false,
        effectiveFrom: "2025-10-05",
        effectiveTo: "2025-10-26",
        isActive: true,
        createdBy: "U123",
        createdDate: "2025-10-01 10:30",
        updatedBy: "U999",
        updatedDate: "2025-10-03 16:45"
    },
    {
        availabilityId: 7,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Sunday",
        startTime: "14:00:00",
        endTime: "20:00:00",
        slotDuration: 30,
        breakSlots: '[{"start":"16:00","end":"16:30"}, {"start":"18:30","end":"18:45"}]',
        isRecurring: false,
        effectiveFrom: "2025-11-01",
        effectiveTo: "2025-11-30",
        isActive: false,
        createdBy: "U123",
        createdDate: "2025-10-15 11:20",
        updatedBy: "U456",
        updatedDate: "2025-10-20 09:15"
    },
    {
        availabilityId: 8,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Monday",
        startTime: "13:00:00",
        endTime: "19:00:00",
        slotDuration: 20,
        breakSlots: '[{"start":"15:00","end":"15:15"}, {"start":"17:30","end":"17:45"}]',
        isRecurring: false,
        effectiveFrom: "2025-12-01",
        effectiveTo: "2025-12-15",
        isActive: true,
        createdBy: "U123",
        createdDate: "2025-11-01 14:30",
        updatedBy: null,
        updatedDate: null
    },
    {
        availabilityId: 9,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Wednesday",
        startTime: "06:00:00",
        endTime: "12:00:00",
        slotDuration: 15,
        breakSlots: '[{"start":"08:00","end":"08:15"}, {"start":"10:30","end":"10:45"}]',
        isRecurring: true,
        effectiveFrom: "2025-07-01",
        effectiveTo: "2025-12-31",
        isActive: true,
        createdBy: "U123",
        createdDate: "2025-07-01 05:30",
        updatedBy: "U777",
        updatedDate: "2025-09-10 12:00"
    },
    {
        availabilityId: 10,
        doctorId: "D101",
        doctorName: "Dr. Ramesh Kumar",
        dayOfWeek: "Friday",
        startTime: "11:00:00",
        endTime: "15:00:00",
        slotDuration: 20,
        breakSlots: '[{"start":"12:30","end":"12:45"}]',
        isRecurring: false,
        effectiveFrom: "2025-10-18",
        effectiveTo: "2025-10-18",
        isActive: false,
        createdBy: "U123",
        createdDate: "2025-10-10 13:45",
        updatedBy: "U888",
        updatedDate: "2025-10-16 11:20"
    }
];

const nonWorkingData = [
    {
        nonWorkingId: 1,
        doctorId: null,
        nonWorkingDate: "2025-10-02",
        type: "Holiday",
        recurrenceType: "Yearly",
        description: "Gandhi Jayanti - National Holiday",
        createdBy: "SYS",
        createdDate: "2025-10-01 10:30",
        updatedBy: "U999",
        updatedDate: "2025-10-02 11:45"
    },
    {
        nonWorkingId: 2,
        doctorId: "D101",
        nonWorkingDate: "2025-10-15",
        type: "Leave",
        recurrenceType: null,
        description: "Personal Medical Leave - Dr. Ramesh Kumar",
        createdBy: "SYS",
        createdDate: "2025-10-01 10:30",
        updatedBy: null,
        updatedDate: null
    }
];

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const formatTime12h = (time24: string) => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
};

function AvailabilityCard() {
    return (
        <div className="bg-surface border border-default rounded-lg shadow-sm">
            <div className="px-2 py-2 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Availability Schedule</h3>
                <Button size="sm">
                    <Plus className="size-4 mr-2" />
                    Add Availability
                </Button>
            </div>
            <Separator />
            <Table className="m-0">
                <TableHeader>
                    <TableRow>
                        <TableHead>Day</TableHead>
                        <TableHead>Time Range</TableHead>
                        <TableHead>Slot Duration</TableHead>
                        <TableHead>Breaks</TableHead>
                        <TableHead>Recurring</TableHead>
                        <TableHead>Effective From</TableHead>
                        <TableHead>Effective To</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-24">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {availabilityData.map((item) => {
                        const breaks = item.breakSlots ? JSON.parse(item.breakSlots) : [];
                        return (
                            <TableRow key={item.availabilityId}>
                                <TableCell className="font-medium">{item.dayOfWeek}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="text-xs">
                                        {formatTime12h(item.startTime.slice(0, 5))} - {formatTime12h(item.endTime.slice(0, 5))}
                                    </Badge>
                                </TableCell>
                                <TableCell>{item.slotDuration} min</TableCell>
                                <TableCell>
                                    {breaks.length > 0 ? (
                                        <div className="space-y-1">
                                            {breaks.map((breakSlot: any, index: number) => (
                                                <div key={index} className="text-xs text-secondary">
                                                    {formatTime12h(breakSlot.start)} - {formatTime12h(breakSlot.end)}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="text-secondary text-sm">None</span>
                                    )}
                                </TableCell>
                                <TableCell>
                                    {item.isRecurring ? "Yes" : "No"}
                                </TableCell>
                                <TableCell className="text-sm">{item.effectiveFrom}</TableCell>
                                <TableCell className="text-sm">{item.effectiveTo}</TableCell>
                                <TableCell>
                                    <Badge variant={item.isActive ? "success" : "secondary"}>
                                        {item.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="sm">
                                            <Edit className="size-4" />
                                        </Button>
                                        <Button variant="ghost" size="sm">
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
            <div className="p-2">
                <EasyPagination
                    totalPages={3}
                    currentPage={1}
                    onPageChange={(page) => console.log('Page changed to:', page)}
                />
            </div>
        </div>
    );
}

function NonWorkingDaysCard() {
    return (
        <div className="bg-surface border border-default rounded-lg shadow-sm">
            <div className="px-2 py-2 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Non-Working Days</h3>
                <Button size="sm">
                    <Plus className="size-4 mr-2" />
                    Add Non-Working Day
                </Button>
            </div>
            <Separator />
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Recurrence</TableHead>
                        <TableHead className="w-24">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {nonWorkingData.map((item) => (
                        <TableRow key={item.nonWorkingId}>
                            <TableCell className="font-medium">{item.nonWorkingDate}</TableCell>
                            <TableCell>{item.description}</TableCell>
                            <TableCell>
                                {item.recurrenceType || "None"}
                            </TableCell>
                            <TableCell>
                                <div className="flex gap-1">
                                    <Button variant="ghost" size="sm">
                                        <Edit className="size-4" />
                                    </Button>
                                    <Button variant="ghost" size="sm">
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="p-2">
                <EasyPagination
                    totalPages={1}
                    currentPage={1}
                    onPageChange={(page) => console.log('Page changed to:', page)}
                />
            </div>
        </div>
    );
}

export function AvailabilityContent() {
    return (
        <div className="bg-background min-h-screen p-6">
            <div className="container max-w-7xl">
                <Tabs defaultValue="availability" className="w-full">
                    <TabsList className="grid grid-cols-2 w-fit">
                        <TabsTrigger value="availability">Availability</TabsTrigger>
                        <TabsTrigger value="non-working">Non-Working Days</TabsTrigger>
                    </TabsList>
                    <TabsContent value="availability">
                        <AvailabilityCard />
                    </TabsContent>
                    <TabsContent value="non-working">
                        <NonWorkingDaysCard />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}