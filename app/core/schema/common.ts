import { z } from 'zod';

export const optionalString = z
    .string()
    .nullable()
    .optional()
    .transform(val => {
        if (val === undefined || val === null) return null;
        const trimmed = val.trim();
        return trimmed === '' ? null : trimmed;
    });