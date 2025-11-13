import { TextField } from "../text-field";

export function NameField({ field, label }: { field: any; label: string }) {
  // Custom onChange that prevents numbers & special characters
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/[^A-Za-z\s]/g, ""); // allow only alphabets and spaces
    field.set(sanitized); // update the value in store
  };

  return (
    <TextField
      label={label}
      required
      field={field}
      placeholder=""
      {...{
        onChange: handleChange,
      }}
    />
  );
}

export function HospitalIdField({ field, label }: { field: any; label: string }) {
  // Custom onChange that allows only numbers
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/[^0-9]/g, ""); // only digits allowed
    field.set(sanitized);
  };

  return (
    <TextField
      label={label}
      required
      field={field}
      placeholder=""
      {...{
        onChange: handleChange,
      }}
    />
  );
}
