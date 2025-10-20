import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/ui/components/dropdown-menu";
import { Calendar, Clock, MoreVertical, Phone, Link2, FileText, Edit, DollarSign } from "lucide-react";

interface DetailHeaderProps {
    appointmentId: string;
    status: "initiated" | "confirmed" | "ongoing" | "completed" | "cancelled";
    date: string;
    time: string;
    countdown?: string;
    role?: "doctor" | "admin";
}

export function DetailHeader({
    appointmentId,
    status,
    date,
    time,
    countdown,
    role = "admin"
}: DetailHeaderProps) {
    const getStatusVariant = () => {
        switch (status) {
            case "confirmed":
                return "bg-emerald-50 text-emerald-700 border-emerald-200";
            case "initiated":
                return "bg-amber-50 text-amber-700 border-amber-200";
            case "ongoing":
                return "bg-blue-50 text-blue-700 border-blue-200";
            case "completed":
                return "bg-gray-50 text-gray-700 border-gray-200";
            case "cancelled":
                return "bg-red-50 text-red-700 border-red-200";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200";
        }
    };

    const getStatusLabel = () => {
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    return (
        <div className="border-b border-default bg-surface px-6 py-4">
            <div className="flex items-center justify-between gap-4">
                {/* Left: Title */}
                <div className="flex-1 min-w-0">
                    <h1 className="text-lg font-semibold text-default">
                        Appointment #{appointmentId}
                    </h1>
                </div>

                {/* Center: Status */}
                <div className="flex items-center justify-center">
                    <Badge variant="outline" className={getStatusVariant()}>
                        {getStatusLabel()}
                    </Badge>
                </div>

                {/* Right: Date, Time, Countdown & Actions */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 text-sm text-secondary">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="size-4" />
                            <span>{date}</span>
                        </div>
                        <span>•</span>
                        <div className="flex items-center gap-1.5">
                            <Clock className="size-4" />
                            <span>{time}</span>
                        </div>
                        {countdown && (
                            <>
                                <span>•</span>
                                <span className="font-medium text-primary">{countdown}</span>
                            </>
                        )}
                    </div>

                    {/* Join Call Button (Doctor only) */}
                    {role === "doctor" && status === "confirmed" && (
                        <Button size="sm">
                            <Phone className="size-4" />
                            Join Call
                        </Button>
                    )}

                    {/* Overflow Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon-sm">
                                <MoreVertical className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuItem>
                                <Calendar className="size-4 mr-2" />
                                Reschedule
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <DollarSign className="size-4 mr-2" />
                                Collect/Record Payment
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                <Link2 className="size-4 mr-2" />
                                Copy Patient Link
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Link2 className="size-4 mr-2" />
                                Copy Doctor Link
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                <FileText className="size-4 mr-2" />
                                Print/Download
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Edit className="size-4 mr-2" />
                                Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                                Cancel Appointment
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
}
