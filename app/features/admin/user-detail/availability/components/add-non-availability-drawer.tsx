import * as React from "react";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus } from "lucide-react";

import { Button } from "@/ui/components/button";
import { DatePicker } from "@/ui/components/date-picker";
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/ui/components/drawer";
import { Field, FieldLabel, FieldError } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";

const formSchema = z.object({
  date: z.date(),
  description: z.string().min(1, "Description is required"),
});

type FormData = z.infer<typeof formSchema>;

export function AddNonAvailabilityDrawer() {
  const [open, setOpen] = React.useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date(),
      description: '',
    },
  });

  const onSubmit = (data: FormData) => {
    console.log('Non-availability data:', data);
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
          Add Non-Availability
        </Button>
      </DrawerTrigger>
      <DrawerContent className="!w-[600px] !max-w-[600px] flex flex-col h-screen !bg-surface">
        <DrawerHeader className="flex-shrink-0">
          <DrawerTitle>Add Non-Availability</DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-4">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Field>
              <FieldLabel>Date</FieldLabel>
              <DatePicker
                date={form.watch('date')}
                onDateChange={(date) => form.setValue('date', date || new Date())}
              />
              <FieldError errors={form.formState.errors.date ? [form.formState.errors.date] : undefined} />
            </Field>

            <Field>
              <FieldLabel>Description</FieldLabel>
              <Textarea
                {...form.register('description')}
                placeholder="e.g., Vacation, Medical leave, Personal time..."
                rows={4}
              />
              <FieldError errors={form.formState.errors.description ? [form.formState.errors.description] : undefined} />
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
