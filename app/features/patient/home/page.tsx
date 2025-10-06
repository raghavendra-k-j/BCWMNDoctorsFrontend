import React from "react";
import { PatientHomeContext } from "./context";
import { PatientHomeStore } from "./store";
import { Calendar, ArrowRight, User, Heart, Activity, Plus, Phone, MessageSquare } from "lucide-react";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";

const nextAppointment = {
    doctor: "Dr. Sarah Johnson",
    specialty: "Cardiology",
    time: "Tomorrow, 10:00 AM",
    location: "Online",
};

// Hero/Welcome Section with embedded next appointment
function WelcomeHero() {
    return (
        <section className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-5 mb-4">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h1 className="text-xl font-bold text-strong mb-1">Good morning, John 👋</h1>
                    <p className="text-secondary text-sm">Ready for your health journey today?</p>
                </div>
                <Button variant="ghost" size="icon-sm" className="text-secondary">
                    <MessageSquare className="w-4 h-4" />
                </Button>
            </div>
            
            {/* Embedded Next Appointment */}
            <div className="bg-surface border border-secondary rounded-xl p-3 flex items-center gap-3 shadow-sm">
                <Avatar
                    id="doctor-sarah-johnson"
                    name="Dr. Sarah Johnson"
                    sizeClass="w-8 h-8"
                    textSizeClass="text-xs"
                />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-medium text-strong text-sm truncate">Dr. Sarah Johnson</h3>
                        <span className="inline-block px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-medium">Next</span>
                    </div>
                    <p className="text-xs text-secondary">Tomorrow, 10:00 AM • Cardiology</p>
                </div>
                <Button variant="outline" size="sm" className="shrink-0">
                    Join
                </Button>
            </div>
        </section>
    );
}

// Quick Actions - Compact horizontal layout
function QuickActions() {
    const actions = [
        { icon: Plus, label: "Book", bg: "bg-primary", text: "text-on-primary" },
        { icon: User, label: "Doctors", bg: "bg-accent", text: "text-on-accent" },
        { icon: Phone, label: "Call", bg: "bg-surface", text: "text-strong", border: "border border-default" },
    ];

    return (
        <section className="mb-4">
            <div className="flex gap-3">
                {actions.map((action, idx) => (
                    <Button
                        key={action.label}
                        variant="outline"
                        className={`flex-1 flex flex-col items-center gap-1 py-3 px-2 rounded-xl h-auto ${action.bg} ${action.text} ${action.border || ''} shadow-sm hover:scale-[0.98] transition-transform`}
                    >
                        <action.icon className="w-5 h-5" />
                        <span className="text-xs font-medium">{action.label}</span>
                    </Button>
                ))}
            </div>
        </section>
    );
}

// Health Snapshot - More compact grid
function HealthSnapshot() {
    const metrics = [
        { label: "Heart Rate", value: "72", unit: "BPM", icon: Heart, status: "normal" },
        { label: "Blood Pressure", value: "120/80", unit: "mmHg", icon: Activity, status: "good" },
    ];

    return (
        <section className="mb-4">
            <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-strong text-base">Health Snapshot</h2>
                <Button variant="ghost" size="sm" className="text-secondary text-xs">
                    View All
                    <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {metrics.map((metric, idx) => (
                    <div key={metric.label} className="bg-surface border border-secondary rounded-lg p-3 text-center">
                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                            <metric.icon className="w-4 h-4 text-primary" />
                        </div>
                        <div className="text-lg font-bold text-strong">{metric.value}</div>
                        <div className="text-xs text-secondary">{metric.unit}</div>
                        <div className="text-xs text-tertiary mt-0.5">{metric.label}</div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// Recent Activity - Compact list
function RecentActivity() {
    const appointments = [
        { doctor: "Dr. Sarah Johnson", specialty: "Cardiology", date: "Oct 15", status: "completed" },
        { doctor: "Dr. Michael Chen", specialty: "General Checkup", date: "Oct 10", status: "completed" },
    ];

    return (
        <section className="bg-surface border border-secondary rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-secondary flex items-center justify-between">
                <h2 className="font-semibold text-strong text-base">Recent Activity</h2>
                <Button variant="ghost" size="sm" className="text-secondary text-xs">
                    View All
                </Button>
            </div>
            <div className="p-3 space-y-2">
                {appointments.map((appt, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-50 transition-colors">
                        <Avatar
                            id={`doctor-${appt.doctor.toLowerCase().replace(/\s/g, '-')}`}
                            name={appt.doctor}
                            sizeClass="w-8 h-8"
                            textSizeClass="text-xs"
                        />
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h4 className="font-medium text-strong text-sm truncate">{appt.doctor}</h4>
                                <span className="inline-block w-2 h-2 bg-success rounded-full"></span>
                            </div>
                            <p className="text-xs text-secondary truncate">{appt.specialty} • {appt.date}</p>
                        </div>
                        <Button variant="ghost" size="icon-sm">
                            <ArrowRight className="w-3 h-3" />
                        </Button>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default function PatientHomePage() {
    const storeRef = React.useRef<PatientHomeStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientHomeStore();
    }
    return (
        <PatientHomeContext.Provider value={storeRef.current}>
            <main className="max-w-3xl mx-auto p-4 space-y-4">
                {/* Hero Section with Welcome + Next Appointment */}
                <WelcomeHero />
                
                {/* Quick Actions */}
                <QuickActions />
                
                {/* Health Snapshot */}
                <HealthSnapshot />
                
                {/* Recent Activity */}
                <RecentActivity />
            </main>
        </PatientHomeContext.Provider>
    );
}