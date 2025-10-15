import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";

interface DataTablePageSizeProps {
  onPageSizeChange: (size: number) => void;
  value: number;
  options?: number[];
}

export function DataTablePageSize({ onPageSizeChange, value, options }: DataTablePageSizeProps) {
  const resolvedOptions = options || [5, 10, 25, 50, 100];
  return (
    <Select onValueChange={(value) => onPageSizeChange(Number(value))} value={value.toString()}>
      <SelectTrigger className="w-auto h-8">
        <SelectValue placeholder="Select page size" />
      </SelectTrigger>
      <SelectContent>
        {resolvedOptions.map((size) => (
          <SelectItem key={size} value={size.toString()}>
            {size} per page
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

