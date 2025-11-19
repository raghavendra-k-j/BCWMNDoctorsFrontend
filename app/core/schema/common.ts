import { z } from 'zod';

export const optionalString = z
    .string()
    .nullable()
    .optional()
    .transform(val => {
        if (!val || typeof val !== 'string') return null;
        const trimmed = val.trim();
        return trimmed === '' ? null : trimmed;
    });