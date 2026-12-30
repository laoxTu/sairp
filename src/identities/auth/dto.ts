import { z } from 'zod';

export const signUpSchema = z.object({
  email: z.email().nonempty(),
  password: z.string().min(8).max(128).nonempty(),
});
export type SignUpDto = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.email().nonempty(),
  password: z.string().nonempty(),
});
export type SignInDto = z.infer<typeof signInSchema>;

export interface SignInResult {
  mfaRequired: boolean;
}

export const emailSchema = z.object({
  email: z.email(),
});
export type EmailDto = z.infer<typeof emailSchema>;

/** The token from the reset link, and the new password, under the sign-up rules. */
export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(12).max(128),
});
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;

export interface EmailVerifyDto {
  email: string;
  verified: boolean;
}
