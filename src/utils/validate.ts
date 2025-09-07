import { z } from 'zod';

export const RegisterSchema = z.object({
  fullName: z.string().min(2).max(200),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'birthDate must be YYYY-MM-DD'),
  email: z.string().email(),
  password: z.string().min(6).max(100)
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export type RegisterDto = z.infer<typeof RegisterSchema>;
export type LoginDto = z.infer<typeof LoginSchema>;
