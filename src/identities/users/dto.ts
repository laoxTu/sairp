import { z } from 'zod';

export const userSchema = z.object({
  email: z.email(),
  name: z.string().nullable(),
});

export type UserDto = z.infer<typeof userSchema>;
