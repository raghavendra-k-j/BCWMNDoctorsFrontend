import * as z from 'zod';

const UserSchema = z.object({
    id: z.number(),
    name: z.string(),
});

const input = {
    id: 1,
    name: "Alice",
};

const parsed = UserSchema.parse(input);

console.log(parsed.id);


