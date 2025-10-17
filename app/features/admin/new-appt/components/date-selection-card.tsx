import { observer } from "mobx-react-lite";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/ui/components/card";
import { Calendar } from "@/ui/components/calendar";
import { useAdminNewAppointmentStore } from "../context";
import { CalendarDays } from "lucide-react";

export const DateSelectionCard = observer(function DateSelectionCard() {
    const store = useAdminNewAppointmentStore();

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-primary" />
                    <CardTitle>Select Appointment Date</CardTitle>
                </div>
                <CardDescription>
                    Choose the date for the appointment
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Calendar
                    mode="single"
                    selected={store.selectedDate}
                    onSelect={(date) => date && store.setSelectedDate(date)}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    className="rounded-md border border-default"
                />
            </CardContent>
        </Card>
    );
});
