import * as React from "react";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus } from "lucide-react";
import type { NonWorkingDayItem } from "@/domain/usermgmt/models/non-working-day-models";

import { Button } from "@/ui/components/button";
import { DatePicker } from "@/ui/components/date-picker";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/ui/components/drawer";
import { Field, FieldLabel, FieldError } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";
import { Combobox } from "@/ui/components/combobox";

const nonWorkingDayTypes = [
  { value: "holiday", label: "Public Holiday" },
  { value: "vacation", label: "Personal Vacation" },
  { value: "sick-leave", label: "Sick Leave" },
  { value: "training", label: "Training/Conference" },
  { value: "other", label: "Other" },
];

const recurrenceOptions = [
  { value: "none", label: "One-time only" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly (Anniversary)" },
];

const formSchema = z.object({
  date: z.date(),
  type: z.string().min(1, "Select a type"),
  description: z.string().min(3, "Enter a brief description (at least 3 characters)").max(200, "Maximum 200 characters"),
  recurrence: z.string(),
});

type FormData = z.infer<typeof formSchema>;

interface NonWorkingDayDrawerProps {
  item?: NonWorkingDayItem | null;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSave?: (data: FormData) => void | Promise<void>;
}

export function NonWorkingDayDrawer({
  item,
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onSave
}: NonWorkingDayDrawerProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? controlledOnOpenChange! : setInternalOpen;

  const isEditMode = !!item;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: item ? {
      date: new Date(item.formattedDate),
      type: item.typeLabel.toLowerCase().replace(' ', '-'),
      description: item.description,
      recurrence: item.recurrenceLabel.toLowerCase(),
    } : {
      date: new Date(),
      type: '',
      description: '',
      recurrence: 'none',
    },
  });

  React.useEffect(() => {
    if (open && item) {
      form.reset({
        date: new Date(item.formattedDate),
        type: item.typeLabel.toLowerCase().replace(' ', '-'),
        description: item.description,
        recurrence: item.recurrenceLabel.toLowerCase(),
      });
    }
  }, [open, item, form]);

  const onSubmit = async (data: FormData) => {
    console.log(isEditMode ? 'Updating non-working day:' : 'Creating non-working day:', data);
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
      {isEditMode ? "Edit Closure" : "Add Closure"}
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
          <DrawerTitle>{isEditMode ? "Edit Unavailable Date" : "Add Unavailable Date"}</DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-4">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Date */}
            <Field>
              <FieldLabel>Date</FieldLabel>
              <DatePicker
                date={form.watch('date')}
                onDateChange={(date) => form.setValue('date', date || new Date())}
              />
              <p className="text-xs text-secondary mt-1">When you won't be available for appointments</p>
              <FieldError errors={form.formState.errors.date ? [form.formState.errors.date] : undefined} />
            </Field>

            {/* Type */}
            <Field>
              <FieldLabel>Reason</FieldLabel>
              <Combobox
                options={nonWorkingDayTypes}
                value={form.watch('type')}
                onValueChange={(value) => form.setValue('type', value as string)}
                placeholder="Select reason for unavailability"
              />
              <FieldError errors={form.formState.errors.type ? [form.formState.errors.type] : undefined} />
            </Field>

            {/* Description */}
            <Field>
              <FieldLabel>Details</FieldLabel>
              <Textarea
                {...form.register('description')}
                placeholder="e.g., Annual conference in New York, Christmas holiday, etc."
                rows={4}
              />
              <p className="text-xs text-secondary mt-1">
                {form.watch('description')?.length || 0}/200 characters
              </p>
              <FieldError errors={form.formState.errors.description ? [form.formState.errors.description] : undefined} />
            </Field>

            {/* Recurrence */}
            <Field>
              <FieldLabel>Recurrence</FieldLabel>
              <Combobox
                options={recurrenceOptions}
                value={form.watch('recurrence')}
                onValueChange={(value) => form.setValue('recurrence', value as string)}
                placeholder="Select recurrence"
              />
              <p className="text-xs text-secondary mt-1">
                Choose if this date repeats (e.g., annual holidays)
              </p>
              <FieldError errors={form.formState.errors.recurrence ? [form.formState.errors.recurrence] : undefined} />
            </Field>
          </form>
        </div>

        <div className="flex-shrink-0 border-t border-default p-4 flex flex-row gap-2 justify-end">
          <Button type="button" variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button type="submit" onClick={form.handleSubmit(onSubmit)}>
            {isEditMode ? "Update Date" : "Add Date"}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
