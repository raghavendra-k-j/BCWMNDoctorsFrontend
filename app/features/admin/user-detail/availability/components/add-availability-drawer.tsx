import * as React from "react";
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus } from "lucide-react";

import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Combobox } from "@/ui/components/combobox";
import { DatePicker } from "@/ui/components/date-picker";
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/ui/components/drawer";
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
  dayOfWeek: z.array(z.string()).min(1, "At least one day must be selected"),
  startTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
  endTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
  slotDuration: z.number().min(1, "Slot duration must be at least 1 minute"),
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

export function AddAvailabilityDrawer() {
  const [open, setOpen] = React.useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      effectiveFrom: new Date(),
      effectiveTo: new Date(),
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

  const onSubmit = (data: FormData) => {
    console.log('Availability data:', data);
    // Here you would typically save to backend
    setOpen(false);
    form.reset();
  };

  const handleCancel = () => {
    setOpen(false);
    form.reset();
  };

  return (
    <Drawer open={open} onOpenChange={setOpen} direction="right">
      <DrawerTrigger asChild>
        <Button size="sm">
          <Plus className="size-4 mr-2" />
          Add Availability
        </Button>
      </DrawerTrigger>
      <DrawerContent className="!w-[600px] !max-w-[600px] flex flex-col h-screen !bg-surface">
        <DrawerHeader className="flex-shrink-0">
          <DrawerTitle>Add Availability</DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-4">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Effective From</FieldLabel>
                <DatePicker
                  date={form.watch('effectiveFrom')}
                  onDateChange={(date) => form.setValue('effectiveFrom', date || new Date())}
                />
                <FieldError errors={form.formState.errors.effectiveFrom ? [form.formState.errors.effectiveFrom] : undefined} />
              </Field>

              <Field>
                <FieldLabel>Effective To</FieldLabel>
                <DatePicker
                  date={form.watch('effectiveTo')}
                  onDateChange={(date) => form.setValue('effectiveTo', date || new Date())}
                />
                <FieldError errors={form.formState.errors.effectiveTo ? [form.formState.errors.effectiveTo] : undefined} />
              </Field>
            </div>

            <Field>
              <FieldLabel>Day of Week</FieldLabel>
              <Combobox
                options={daysOfWeek.map(d => ({ value: d, label: d }))}
                value={form.watch('dayOfWeek')}
                onValueChange={(value) => form.setValue('dayOfWeek', value as string[])}
                placeholder="Select days"
                multiple={true}
              />
              <FieldError errors={form.formState.errors.dayOfWeek ? [form.formState.errors.dayOfWeek] : undefined} />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Start Time</FieldLabel>
                <Input
                  type="time"
                  {...form.register('startTime')}
                />
                <FieldError errors={form.formState.errors.startTime ? [form.formState.errors.startTime] : undefined} />
              </Field>

              <Field>
                <FieldLabel>End Time</FieldLabel>
                <Input
                  type="time"
                  {...form.register('endTime')}
                />
                <FieldError errors={form.formState.errors.endTime ? [form.formState.errors.endTime] : undefined} />
              </Field>
            </div>

            <Field>
              <FieldLabel>Slot Duration (minutes)</FieldLabel>
              <Input
                type="number"
                min="1"
                {...form.register('slotDuration', { valueAsNumber: true })}
              />
              <FieldError errors={form.formState.errors.slotDuration ? [form.formState.errors.slotDuration] : undefined} />
            </Field>

            <div className="flex gap-6">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isRecurring"
                  checked={form.watch('isRecurring')}
                  onCheckedChange={(checked) => form.setValue('isRecurring', !!checked)}
                />
                <FieldLabel htmlFor="isRecurring">Recurring</FieldLabel>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={form.watch('isActive')}
                  onCheckedChange={(checked) => form.setValue('isActive', !!checked)}
                />
                <FieldLabel htmlFor="isActive">Active</FieldLabel>
              </div>
            </div>

            <Field>
              <FieldLabel>Break Slots</FieldLabel>
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-4 gap-2 items-center">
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
                        placeholder="Start time"
                      />
                      <FieldError errors={form.formState.errors.breakSlots?.[index]?.start ? [form.formState.errors.breakSlots[index].start] : undefined} />
                    </div>
                    <div>
                      <Input
                        type="time"
                        {...form.register(`breakSlots.${index}.end`)}
                        placeholder="End time"
                      />
                      <FieldError errors={form.formState.errors.breakSlots?.[index]?.end ? [form.formState.errors.breakSlots[index].end] : undefined} />
                    </div>
                    <div className="flex justify-center">
                      <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>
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
                  Add Break Slot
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
            Save
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
