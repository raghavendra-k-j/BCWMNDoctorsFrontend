import React, { useState } from "react";
import { useParams } from 'react-router';
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";
import { Checkbox } from "@/ui/components/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/components/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/components/table";
import { Separator } from "@/ui/components/separator";
import { Calendar } from "@/ui/components/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Combobox } from "@/ui/components/combobox";
import { Textarea } from "@/ui/components/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/ui/components/dialog";
import { EasyAppbarPageLayout } from "@/features/admin-shell/components/easy-appbar-page-layout";
import { EasyAdminAppBar, EasyAdminAppBarTitle } from "@/features/admin-shell/components/easy-admin-appbar";
import { Plus, Trash2, Clock, Calendar as CalendarIcon, Save, X, User } from "lucide-react";
import { format } from "date-fns";

interface AvailabilitySlot {
    id: string;
    daysOfWeek: string[]; // Changed from dayOfWeek: string
    startTime: string;
    endTime: string;
    slotDuration: number;
    breakSlots: Array<{ start: string; end: string; }>;
    isRecurring: boolean;
    effectiveFrom?: Date;
    effectiveTo?: Date;
    isActive: boolean;
}

interface NonWorkingDay {
    id: string;
    nonWorkingDate?: Date;
    type: 'Holiday' | 'Leave';
    recurrenceType: 'None' | 'Yearly' | 'Monthly';
    description: string;
}

const DAYS_OF_WEEK = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export default function DoctorAvailabilityPage() {
    const { userId } = useParams<{ userId: string }>();
    const [activeTab, setActiveTab] = useState<'schedule' | 'nonworking'>('schedule');

    // Availability Schedule State
    const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);
    const [editingSlot, setEditingSlot] = useState<AvailabilitySlot | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);

    // Non-Working Days State
    const [nonWorkingDays, setNonWorkingDays] = useState<NonWorkingDay[]>([]);
    const [editingNonWorking, setEditingNonWorking] = useState<NonWorkingDay | null>(null);
    const [showAddNonWorkingForm, setShowAddNonWorkingForm] = useState(false);

    // Form states
    const [formData, setFormData] = useState({
        daysOfWeek: [] as string[], // Changed from dayOfWeek: ''
        startTime: '',
        endTime: '',
        slotDuration: '', // Changed to string for input field
        breakSlots: [] as Array<{ start: string; end: string; }>,
        isRecurring: true,
        effectiveFrom: undefined as Date | undefined,
        effectiveTo: undefined as Date | undefined,
        isActive: true
    });

    const [nonWorkingFormData, setNonWorkingFormData] = useState({
        nonWorkingDate: undefined as Date | undefined,
        type: 'Holiday' as 'Holiday' | 'Leave',
        recurrenceType: 'None' as 'None' | 'Yearly' | 'Monthly',
        description: ''
    });

    const resetForm = () => {
        setFormData({
            daysOfWeek: [], // Changed from dayOfWeek: ''
            startTime: '',
            endTime: '',
            slotDuration: '', // Changed to string for input field
            breakSlots: [],
            isRecurring: true,
            effectiveFrom: undefined,
            effectiveTo: undefined,
            isActive: true
        });
    };

    const resetNonWorkingForm = () => {
        setNonWorkingFormData({
            nonWorkingDate: undefined,
            type: 'Holiday',
            recurrenceType: 'None',
            description: ''
        });
    };

    const handleAddAvailabilitySlot = () => {
        if (formData.daysOfWeek.length === 0 || !formData.startTime || !formData.endTime || !formData.slotDuration) return;

        const newSlot: AvailabilitySlot = {
            id: Date.now().toString(),
            daysOfWeek: formData.daysOfWeek,
            startTime: formData.startTime,
            endTime: formData.endTime,
            slotDuration: parseInt(formData.slotDuration), // Convert to number
            breakSlots: formData.breakSlots,
            isRecurring: formData.isRecurring,
            effectiveFrom: formData.effectiveFrom,
            effectiveTo: formData.effectiveTo,
            isActive: formData.isActive
        };

        setAvailabilitySlots([...availabilitySlots, newSlot]);
        resetForm();
        setShowAddForm(false);
    };

    const handleEditSlot = (slot: AvailabilitySlot) => {
        setEditingSlot(slot);
        setFormData({
            daysOfWeek: slot.daysOfWeek, // Changed from dayOfWeek
            startTime: slot.startTime,
            endTime: slot.endTime,
            slotDuration: slot.slotDuration.toString(), // Convert to string for input
            breakSlots: slot.breakSlots,
            isRecurring: slot.isRecurring,
            effectiveFrom: slot.effectiveFrom,
            effectiveTo: slot.effectiveTo,
            isActive: slot.isActive
        });
        setShowAddForm(true);
    };

    const handleUpdateSlot = () => {
        if (!editingSlot) return;

        const updatedSlots = availabilitySlots.map(slot =>
            slot.id === editingSlot.id
                ? {
                    ...slot,
                    daysOfWeek: formData.daysOfWeek,
                    startTime: formData.startTime,
                    endTime: formData.endTime,
                    slotDuration: parseInt(formData.slotDuration), // Convert to number
                    breakSlots: formData.breakSlots,
                    isRecurring: formData.isRecurring,
                    effectiveFrom: formData.effectiveFrom,
                    effectiveTo: formData.effectiveTo,
                    isActive: formData.isActive
                }
                : slot
        );

        setAvailabilitySlots(updatedSlots);
        setEditingSlot(null);
        resetForm();
        setShowAddForm(false);
    };

    const handleDeleteSlot = (id: string) => {
        setAvailabilitySlots(availabilitySlots.filter(slot => slot.id !== id));
    };

    const handleAddBreakSlot = () => {
        setFormData({
            ...formData,
            breakSlots: [...formData.breakSlots, { start: '', end: '' }]
        });
    };

    const handleRemoveBreakSlot = (index: number) => {
        setFormData({
            ...formData,
            breakSlots: formData.breakSlots.filter((_, i) => i !== index)
        });
    };

    const handleBreakSlotChange = (index: number, field: 'start' | 'end', value: string) => {
        const updatedBreaks = formData.breakSlots.map((breakSlot, i) =>
            i === index ? { ...breakSlot, [field]: value } : breakSlot
        );
        setFormData({ ...formData, breakSlots: updatedBreaks });
    };

    const handleAddNonWorkingDay = () => {
        if (!nonWorkingFormData.nonWorkingDate) return;

        const newNonWorking: NonWorkingDay = {
            id: Date.now().toString(),
            ...nonWorkingFormData
        };

        setNonWorkingDays([...nonWorkingDays, newNonWorking]);
        resetNonWorkingForm();
        setShowAddNonWorkingForm(false);
    };

    const handleEditNonWorking = (nonWorking: NonWorkingDay) => {
        setEditingNonWorking(nonWorking);
        setNonWorkingFormData({
            nonWorkingDate: nonWorking.nonWorkingDate,
            type: nonWorking.type,
            recurrenceType: nonWorking.recurrenceType,
            description: nonWorking.description
        });
        setShowAddNonWorkingForm(true);
    };

    const handleUpdateNonWorking = () => {
        if (!editingNonWorking) return;

        const updatedNonWorking = nonWorkingDays.map(nw =>
            nw.id === editingNonWorking.id
                ? { ...nw, ...nonWorkingFormData }
                : nw
        );

        setNonWorkingDays(updatedNonWorking);
        setEditingNonWorking(null);
        resetNonWorkingForm();
        setShowAddNonWorkingForm(false);
    };

    const handleDeleteNonWorking = (id: string) => {
        setNonWorkingDays(nonWorkingDays.filter(nw => nw.id !== id));
    };

    return (
        <EasyAppbarPageLayout
            appBar={{
                startContent: (
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-100">
                            <User className="w-4 h-4 text-primary-600" />
                        </div>
                        <EasyAdminAppBarTitle>Doctor Availability</EasyAdminAppBarTitle>
                    </div>
                ),
                endContent: userId && (
                    <div className="text-sm text-secondary px-3 py-1 bg-surface rounded-md border">
                        Doctor ID: <span className="font-medium text-default">{userId}</span>
                    </div>
                )
            }}
            bodyClassName="bg-background"
        >
            <div className="max-w-7xl mx-auto p-6 space-y-8">
                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'schedule' | 'nonworking')} className="space-y-6">
                    <TabsList className="grid w-full max-w-md grid-cols-2 bg-surface border shadow-sm">
                        <TabsTrigger value="schedule" className="flex items-center gap-2 data-[state=active]:bg-primary-50 data-[state=active]:text-primary-700">
                            <Clock className="w-4 h-4" />
                            Weekly Schedule
                        </TabsTrigger>
                        <TabsTrigger value="nonworking" className="flex items-center gap-2 data-[state=active]:bg-primary-50 data-[state=active]:text-primary-700">
                            <CalendarIcon className="w-4 h-4" />
                            Non-Working Days
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="schedule" className="space-y-6 mt-6">
                        <Card className="border shadow-sm bg-surface">
                            <CardContent className="space-y-6">
                                <div className="flex justify-end">
                                    <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
                                        <DialogTrigger asChild>
                                            <Button
                                                className="bg-primary-600 hover:bg-primary-700 text-on-primary shadow-sm"
                                            >
                                                <Plus className="w-4 h-4 mr-2" />
                                                Add Schedule
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle className="text-xl text-strong">
                                                    {editingSlot ? 'Edit Availability Slot' : 'Add New Availability Slot'}
                                                </DialogTitle>
                                            </DialogHeader>
                                            <div className="space-y-6">
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="daysOfWeek" className="text-sm font-medium text-default">Days of Week *</Label>
                                                        <Combobox
                                                            options={DAYS_OF_WEEK.map(day => ({ label: day, value: day }))}
                                                            value={formData.daysOfWeek}
                                                            onValueChange={(value) => setFormData({ ...formData, daysOfWeek: Array.isArray(value) ? value : [value] })}
                                                            placeholder="Select days"
                                                            multiple
                                                            width="w-full"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="startTime" className="text-sm font-medium text-default">Start Time *</Label>
                                                        <Input
                                                            id="startTime"
                                                            type="time"
                                                            value={formData.startTime}
                                                            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                                            className="bg-background border-default focus:border-primary-500 focus:ring-primary-500"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="endTime" className="text-sm font-medium text-default">End Time *</Label>
                                                        <Input
                                                            id="endTime"
                                                            type="time"
                                                            value={formData.endTime}
                                                            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                                            className="bg-background border-default focus:border-primary-500 focus:ring-primary-500"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="slotDuration" className="text-sm font-medium text-default">Slot Duration (minutes) *</Label>
                                                        <Input
                                                            id="slotDuration"
                                                            type="number"
                                                            value={formData.slotDuration}
                                                            onChange={(e) => setFormData({ ...formData, slotDuration: e.target.value })}
                                                            placeholder="15"
                                                            min="1"
                                                            className="bg-background border-default focus:border-primary-500 focus:ring-primary-500"
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-medium text-default">Effective From</Label>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <Button variant="outline" className="w-full justify-start text-left font-normal bg-background border-default hover:bg-surface">
                                                                    {formData.effectiveFrom ? format(formData.effectiveFrom, "PPP") : "Pick a date"}
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0 bg-surface border border-default shadow-lg">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={formData.effectiveFrom}
                                                                    onSelect={(date) => setFormData({ ...formData, effectiveFrom: date })}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-medium text-default">Effective To</Label>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <Button variant="outline" className="w-full justify-start text-left font-normal bg-background border-default hover:bg-surface">
                                                                    {formData.effectiveTo ? format(formData.effectiveTo, "PPP") : "Pick a date"}
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0 bg-surface border shadow-lg">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={formData.effectiveTo}
                                                                    onSelect={(date) => setFormData({ ...formData, effectiveTo: date })}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>
                                                </div>

                                                <div className="flex items-center space-x-3">
                                                    <Checkbox
                                                        id="isRecurring"
                                                        checked={formData.isRecurring}
                                                        onCheckedChange={(checked) => setFormData({ ...formData, isRecurring: !!checked })}
                                                        className="border-default data-[state=checked]:bg-primary-600 data-[state=checked]:border-primary-600"
                                                    />
                                                    <Label htmlFor="isRecurring" className="text-sm text-default">Recurring weekly</Label>
                                                </div>

                                                <div className="flex items-center space-x-3">
                                                    <Checkbox
                                                        id="isActive"
                                                        checked={formData.isActive}
                                                        onCheckedChange={(checked) => setFormData({ ...formData, isActive: !!checked })}
                                                        className="border-default data-[state=checked]:bg-primary-600 data-[state=checked]:border-primary-600"
                                                    />
                                                    <Label htmlFor="isActive" className="text-sm text-default">Active</Label>
                                                </div>

                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-sm font-medium text-default">Break Slots</Label>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={handleAddBreakSlot}
                                                            className="bg-background border-default hover:bg-surface"
                                                        >
                                                            <Plus className="w-4 h-4 mr-2" />
                                                            Add Break
                                                        </Button>
                                                    </div>
                                                    {formData.breakSlots.map((breakSlot, index) => (
                                                        <div key={index} className="flex items-center gap-3 p-3 bg-background rounded-lg border border-default">
                                                            <Input
                                                                type="time"
                                                                placeholder="Start"
                                                                value={breakSlot.start}
                                                                onChange={(e) => handleBreakSlotChange(index, 'start', e.target.value)}
                                                                className="flex-1 bg-background border-default focus:border-primary-500 focus:ring-primary-500"
                                                            />
                                                            <span className="text-secondary text-sm">to</span>
                                                            <Input
                                                                type="time"
                                                                placeholder="End"
                                                                value={breakSlot.end}
                                                                onChange={(e) => handleBreakSlotChange(index, 'end', e.target.value)}
                                                                className="flex-1 bg-background border-default focus:border-primary-500 focus:ring-primary-500"
                                                            />
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleRemoveBreakSlot(index)}
                                                                className="bg-background border-default hover:bg-surface"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="flex gap-3 pt-6 border-t border-default">
                                                    <Button
                                                        onClick={editingSlot ? handleUpdateSlot : handleAddAvailabilitySlot}
                                                        className="bg-primary-600 hover:bg-primary-700 text-on-primary shadow-sm"
                                                    >
                                                        <Save className="w-4 h-4 mr-2" />
                                                        {editingSlot ? 'Update' : 'Save'} Slot
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => {
                                                            setShowAddForm(false);
                                                            setEditingSlot(null);
                                                            resetForm();
                                                        }}
                                                        className="bg-background border-default hover:bg-surface"
                                                    >
                                                        <X className="w-4 h-4 mr-2" />
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                                <div className="space-y-4">
                                    {availabilitySlots.length === 0 ? (
                                        <div className="text-center py-12">
                                            <Clock className="w-12 h-12 text-tertiary mx-auto mb-4" />
                                            <h3 className="text-lg font-medium text-default mb-2">No availability slots configured</h3>
                                            <p className="text-secondary">Get started by adding your first schedule slot above.</p>
                                        </div>
                                    ) : (
                                        <div className="bg-surface rounded-lg border border-default overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="bg-surface border-b border-default hover:bg-surface">
                                                        <TableHead className="text-strong font-semibold">Days</TableHead>
                                                        <TableHead className="text-strong font-semibold">Time Range</TableHead>
                                                        <TableHead className="text-strong font-semibold">Slot Duration</TableHead>
                                                        <TableHead className="text-strong font-semibold">Breaks</TableHead>
                                                        <TableHead className="text-strong font-semibold">Recurring</TableHead>
                                                        <TableHead className="text-strong font-semibold">Status</TableHead>
                                                        <TableHead className="text-strong font-semibold">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {availabilitySlots.map((slot) => (
                                                        <TableRow key={slot.id} className="border-b border-default hover:bg-surface/50">
                                                            <TableCell className="font-medium text-default">{slot.daysOfWeek.join(', ')}</TableCell>
                                                            <TableCell className="text-secondary">{slot.startTime} - {slot.endTime}</TableCell>
                                                            <TableCell className="text-secondary">{slot.slotDuration} min</TableCell>
                                                            <TableCell className="text-secondary">
                                                                {slot.breakSlots.length > 0 ? (
                                                                    <div className="text-sm space-y-1">
                                                                        {slot.breakSlots.map((breakSlot, idx) => (
                                                                            <div key={idx} className="text-tertiary">{breakSlot.start}-{breakSlot.end}</div>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-tertiary">None</span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                                    slot.isRecurring
                                                                        ? 'bg-success-100 text-success-800'
                                                                        : 'bg-neutral-100 text-neutral-800'
                                                                }`}>
                                                                    {slot.isRecurring ? "Yes" : "No"}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                                    slot.isActive
                                                                        ? 'bg-success-100 text-success-800'
                                                                        : 'bg-error-100 text-error-800'
                                                                }`}>
                                                                    {slot.isActive ? "Active" : "Inactive"}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex gap-2">
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleEditSlot(slot)}
                                                                        className="bg-background border-default hover:bg-surface"
                                                                    >
                                                                        Edit
                                                                    </Button>
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleDeleteSlot(slot.id)}
                                                                        className="bg-background border-default hover:bg-surface text-error-600 hover:text-error-700"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="nonworking" className="space-y-6 mt-6">
                        <Card className="border shadow-sm bg-surface">
                            <CardContent className="space-y-6">
                                <div className="flex justify-end">
                                    <Dialog open={showAddNonWorkingForm} onOpenChange={setShowAddNonWorkingForm}>
                                        <DialogTrigger asChild>
                                            <Button
                                                className="bg-primary-600 hover:bg-primary-700 text-on-primary shadow-sm"
                                            >
                                                <Plus className="w-4 h-4 mr-2" />
                                                Add Day
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle className="text-xl text-strong">
                                                    {editingNonWorking ? 'Edit Non-Working Day' : 'Add Non-Working Day'}
                                                </DialogTitle>
                                            </DialogHeader>
                                            <div className="space-y-6">
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="nonWorkingDate" className="text-sm font-medium text-default">Date *</Label>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <Button variant="outline" className="w-full justify-start text-left font-normal bg-background border-default hover:bg-surface">
                                                                    {nonWorkingFormData.nonWorkingDate
                                                                        ? format(nonWorkingFormData.nonWorkingDate, "PPP")
                                                                        : "Pick a date"
                                                                    }
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0 bg-surface border shadow-lg">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={nonWorkingFormData.nonWorkingDate}
                                                                    onSelect={(date) => setNonWorkingFormData({ ...nonWorkingFormData, nonWorkingDate: date })}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="type" className="text-sm font-medium text-default">Type *</Label>
                                                        <Select
                                                            value={nonWorkingFormData.type}
                                                            onValueChange={(value) => setNonWorkingFormData({
                                                                ...nonWorkingFormData,
                                                                type: value as 'Holiday' | 'Leave'
                                                            })}
                                                        >
                                                            <SelectTrigger className="bg-background border-default focus:border-primary-500 focus:ring-primary-500">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent className="bg-surface border shadow-lg">
                                                                <SelectItem value="Holiday">Holiday</SelectItem>
                                                                <SelectItem value="Leave">Leave</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="recurrenceType" className="text-sm font-medium text-default">Recurrence</Label>
                                                        <Select
                                                            value={nonWorkingFormData.recurrenceType}
                                                            onValueChange={(value) => setNonWorkingFormData({
                                                                ...nonWorkingFormData,
                                                                recurrenceType: value as 'None' | 'Yearly' | 'Monthly'
                                                            })}
                                                        >
                                                            <SelectTrigger className="bg-background border-default focus:border-primary-500 focus:ring-primary-500">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent className="bg-surface border shadow-lg">
                                                                <SelectItem value="None">None</SelectItem>
                                                                <SelectItem value="Yearly">Yearly</SelectItem>
                                                                <SelectItem value="Monthly">Monthly</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="description" className="text-sm font-medium text-default">Description</Label>
                                                    <Textarea
                                                        id="description"
                                                        value={nonWorkingFormData.description}
                                                        onChange={(e) => setNonWorkingFormData({ ...nonWorkingFormData, description: e.target.value })}
                                                        placeholder="Reason for non-working day"
                                                        rows={3}
                                                        className="bg-background border-default focus:border-primary-500 focus:ring-primary-500 resize-none"
                                                    />
                                                </div>

                                                <div className="flex gap-3 pt-6 border-t border-default">
                                                    <Button
                                                        onClick={editingNonWorking ? handleUpdateNonWorking : handleAddNonWorkingDay}
                                                        className="bg-primary-600 hover:bg-primary-700 text-on-primary shadow-sm"
                                                    >
                                                        <Save className="w-4 h-4 mr-2" />
                                                        {editingNonWorking ? 'Update' : 'Save'} Day
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => {
                                                            setShowAddNonWorkingForm(false);
                                                            setEditingNonWorking(null);
                                                            resetNonWorkingForm();
                                                        }}
                                                        className="bg-background border-default hover:bg-surface"
                                                    >
                                                        <X className="w-4 h-4 mr-2" />
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                                <div className="space-y-4">
                                    {nonWorkingDays.length === 0 ? (
                                        <div className="text-center py-12">
                                            <CalendarIcon className="w-12 h-12 text-tertiary mx-auto mb-4" />
                                            <h3 className="text-lg font-medium text-default mb-2">No non-working days configured</h3>
                                            <p className="text-secondary">Add holidays, leaves, or other non-working periods above.</p>
                                        </div>
                                    ) : (
                                        <div className="bg-surface rounded-lg border border-default overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="bg-surface border-b border-default hover:bg-surface">
                                                        <TableHead className="text-strong font-semibold">Date</TableHead>
                                                        <TableHead className="text-strong font-semibold">Type</TableHead>
                                                        <TableHead className="text-strong font-semibold">Recurrence</TableHead>
                                                        <TableHead className="text-strong font-semibold">Description</TableHead>
                                                        <TableHead className="text-strong font-semibold">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {nonWorkingDays.map((nw) => (
                                                        <TableRow key={nw.id} className="border-b border-default hover:bg-surface/50">
                                                            <TableCell className="font-medium text-default">
                                                                {nw.nonWorkingDate ? format(nw.nonWorkingDate, "PPP") : ''}
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                                                    nw.type === 'Holiday'
                                                                        ? 'bg-primary-100 text-primary-800'
                                                                        : 'bg-neutral-100 text-neutral-800'
                                                                }`}>
                                                                    {nw.type}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-neutral-100 text-neutral-800">
                                                                    {nw.recurrenceType}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="text-secondary max-w-xs truncate">{nw.description || '-'}</TableCell>
                                                            <TableCell>
                                                                <div className="flex gap-2">
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleEditNonWorking(nw)}
                                                                        className="bg-background border-default hover:bg-surface"
                                                                    >
                                                                        Edit
                                                                    </Button>
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleDeleteNonWorking(nw.id)}
                                                                        className="bg-background border-default hover:bg-surface text-error-600 hover:text-error-700"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </EasyAppbarPageLayout>
    );
}