import { z } from 'zod';

export function zodToValidator<T>(schema: z.ZodSchema<T>) {
    return (value: T): string | null => {
        const result = schema.safeParse(value);
        if (result.success) return null;
        return result.error.message;
    };
}