import * as React from "react";
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus } from "lucide-react";
import type { AvailabilityItem } from "@/domain/usermgmt/models/availability-models";

import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Combobox } from "@/ui/components/combobox";
import { DatePicker } from "@/ui/components/date-picker";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/ui/components/drawer";
import { Field, FieldLabel, FieldError } from "@/ui/components/field";
import { Input } from "@/ui/components/input";

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const breakSlotSchema = z.object({
  day: z.string().min(1, "Day is required"),
  start: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
  end: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
});

const formSchema = z.object({
  effectiveFrom: z.date(),
  effectiveTo: z.date(),
  dayOfWeek: z.array(z.string()).min(1, "Select at least one day"),
  startTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Enter valid time"),
  endTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Enter valid time"),
  slotDuration: z.number().min(5, "Minimum 5 minutes").max(120, "Maximum 120 minutes"),
  isRecurring: z.boolean(),
  isActive: z.boolean(),
  breakSlots: z.array(breakSlotSchema),
}).refine((data) => {
  const start = new Date(`1970-01-01T${data.startTime}:00`);
  const end = new Date(`1970-01-01T${data.endTime}:00`);
  return end > start;
}, {
  message: "End time must be after start time",
  path: ["endTime"],
});

type FormData = z.infer<typeof formSchema>;

interface AvailabilityDrawerProps {
  item?: AvailabilityItem | null;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSave?: (data: FormData) => void | Promise<void>;
}

export function AvailabilityDrawer({
  item,
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onSave
}: AvailabilityDrawerProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? controlledOnOpenChange! : setInternalOpen;

  const isEditMode = !!item;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: item ? {
      effectiveFrom: item.effectiveFrom,
      effectiveTo: item.effectiveTo || new Date(),
      dayOfWeek: [item.dayLabel],
      startTime: item.timeRange.split(' - ')[0],
      endTime: item.timeRange.split(' - ')[1],
      slotDuration: item.slotDuration,
      isRecurring: item.isRecurring,
      isActive: item.isActive,
      breakSlots: item.breakSlots.map(slot => ({
        day: item.dayLabel,
        start: slot.start,
        end: slot.end
      })),
    } : {
      effectiveFrom: new Date(),
      effectiveTo: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
      dayOfWeek: [],
      startTime: '',
      endTime: '',
      slotDuration: 30,
      isRecurring: true,
      isActive: true,
      breakSlots: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'breakSlots',
  });

  React.useEffect(() => {
    if (open && item) {
      form.reset({
        effectiveFrom: item.effectiveFrom,
        effectiveTo: item.effectiveTo || new Date(),
        dayOfWeek: [item.dayLabel],
        startTime: item.timeRange.split(' - ')[0],
        endTime: item.timeRange.split(' - ')[1],
        slotDuration: item.slotDuration,
        isRecurring: item.isRecurring,
        isActive: item.isActive,
        breakSlots: item.breakSlots.map(slot => ({
          day: item.dayLabel,
          start: slot.start,
          end: slot.end
        })),
      });
    }
  }, [open, item, form]);

  const onSubmit = async (data: FormData) => {
    console.log(isEditMode ? 'Updating availability:' : 'Creating availability:', data);
    if (onSave) {
      await onSave(data);
    }
    setOpen(false);
    form.reset();
  };

  const handleCancel = () => {
    setOpen(false);
    form.reset();
  };

  const defaultTrigger = (
    <Button size="sm">
      <Plus className="size-4 mr-2" />
      {isEditMode ? "Edit Schedule" : "Add Schedule"}
    </Button>
  );

  return (
    <Drawer open={open} onOpenChange={setOpen} direction="right">
      {trigger !== undefined ? (
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      ) : (
        <DrawerTrigger asChild>{defaultTrigger}</DrawerTrigger>
      )}
      <DrawerContent className="!w-[600px] !max-w-[600px] flex flex-col h-screen !bg-surface">
        <DrawerHeader className="flex-shrink-0">
          <DrawerTitle>{isEditMode ? "Edit Availability Schedule" : "Add Availability Schedule"}</DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-4">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Effective Period */}
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Start Date</FieldLabel>
                <DatePicker
                  date={form.watch('effectiveFrom')}
                  onDateChange={(date) => form.setValue('effectiveFrom', date || new Date())}
                />
                <FieldError errors={form.formState.errors.effectiveFrom ? [form.formState.errors.effectiveFrom] : undefined} />
              </Field>

              <Field>
                <FieldLabel>End Date</FieldLabel>
                <DatePicker
                  date={form.watch('effectiveTo')}
                  onDateChange={(date) => form.setValue('effectiveTo', date || new Date())}
                />
                <FieldError errors={form.formState.errors.effectiveTo ? [form.formState.errors.effectiveTo] : undefined} />
              </Field>
            </div>

            {/* Days Selection */}
            <Field>
              <FieldLabel>Available Days</FieldLabel>
              <Combobox
                options={daysOfWeek.map(d => ({ value: d, label: d }))}
                value={form.watch('dayOfWeek')}
                onValueChange={(value) => form.setValue('dayOfWeek', value as string[])}
                placeholder="Select days when you're available"
                multiple={true}
              />
              <FieldError errors={form.formState.errors.dayOfWeek ? [form.formState.errors.dayOfWeek] : undefined} />
            </Field>

            {/* Time Range */}
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Available From</FieldLabel>
                <Input
                  type="time"
                  {...form.register('startTime')}
                />
                <FieldError errors={form.formState.errors.startTime ? [form.formState.errors.startTime] : undefined} />
              </Field>

              <Field>
                <FieldLabel>Available Until</FieldLabel>
                <Input
                  type="time"
                  {...form.register('endTime')}
                />
                <FieldError errors={form.formState.errors.endTime ? [form.formState.errors.endTime] : undefined} />
              </Field>
            </div>

            {/* Appointment Settings */}
            <Field>
              <FieldLabel>Appointment Duration (minutes)</FieldLabel>
              <Input
                type="number"
                min="5"
                max="120"
                step="5"
                {...form.register('slotDuration', { valueAsNumber: true })}
              />
              <p className="text-xs text-secondary mt-1">How long each appointment slot should be</p>
              <FieldError errors={form.formState.errors.slotDuration ? [form.formState.errors.slotDuration] : undefined} />
            </Field>

            {/* Options */}
            <div className="flex gap-6">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isRecurring"
                  checked={form.watch('isRecurring')}
                  onCheckedChange={(checked) => form.setValue('isRecurring', !!checked)}
                />
                <FieldLabel htmlFor="isRecurring" className="!mb-0">Repeat weekly</FieldLabel>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={form.watch('isActive')}
                  onCheckedChange={(checked) => form.setValue('isActive', !!checked)}
                />
                <FieldLabel htmlFor="isActive" className="!mb-0">Available for booking</FieldLabel>
              </div>
            </div>

            {/* Break Times */}
            <Field>
              <FieldLabel>Break Times (Optional)</FieldLabel>
              <p className="text-xs text-secondary mb-3">Add lunch breaks or other unavailable periods</p>
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-4 gap-2 items-start">
                    <div>
                      <Combobox
                        options={daysOfWeek.map(d => ({ value: d, label: d }))}
                        value={form.watch(`breakSlots.${index}.day`)}
                        onValueChange={(value) => form.setValue(`breakSlots.${index}.day`, value as string)}
                        placeholder="Day"
                        width="w-full"
                      />
                      <FieldError errors={form.formState.errors.breakSlots?.[index]?.day ? [form.formState.errors.breakSlots[index].day] : undefined} />
                    </div>
                    <div>
                      <Input
                        type="time"
                        {...form.register(`breakSlots.${index}.start`)}
                        placeholder="Start"
                      />
                      <FieldError errors={form.formState.errors.breakSlots?.[index]?.start ? [form.formState.errors.breakSlots[index].start] : undefined} />
                    </div>
                    <div>
                      <Input
                        type="time"
                        {...form.register(`breakSlots.${index}.end`)}
                        placeholder="End"
                      />
                      <FieldError errors={form.formState.errors.breakSlots?.[index]?.end ? [form.formState.errors.breakSlots[index].end] : undefined} />
                    </div>
                    <div className="flex justify-center">
                      <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ day: form.watch('dayOfWeek')[0] || daysOfWeek[0], start: '', end: '' })}
                >
                  <Plus className="size-4 mr-1" />
                  Add Break
                </Button>
              </div>
            </Field>
          </form>
        </div>

        <div className="flex-shrink-0 border-t border-default p-4 flex flex-row gap-2 justify-end">
          <Button type="button" variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button type="submit" onClick={form.handleSubmit(onSubmit)}>
            {isEditMode ? "Update Schedule" : "Create Schedule"}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
