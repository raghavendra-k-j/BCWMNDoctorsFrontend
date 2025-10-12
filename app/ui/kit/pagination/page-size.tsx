import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";

interface PageSizeSelectorProps {
  onPageSizeChange: (size: number) => void;
  defaultValue?: number;
}

const PageSizeSelector: React.FC<PageSizeSelectorProps> = ({ onPageSizeChange, defaultValue = 10 }) => {
  const options = [5, 10, 15, 20, 25];

  return (
    <Select onValueChange={(value) => onPageSizeChange(Number(value))} defaultValue={defaultValue.toString()}>
      <SelectTrigger className="w-auto">
        <SelectValue placeholder="Select page size" />
      </SelectTrigger>
      <SelectContent>
        {options.map((size) => (
          <SelectItem key={size} value={size.toString()}>
            {size}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default PageSizeSelector;
