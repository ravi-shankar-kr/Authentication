import { z } from "zod";

const password = z.string().min(8, "Password must be at least 8 characters");

export const registerSchema = z.object({
  body: z.object({
    businessName: z.string().min(2),
    businessEmail: z.string().email(),
    phone: z.string().optional(),
    address: z.string().optional(),
    name: z.string().min(2),
    email: z.string().email(),
    password,
  }),
});

export const loginSchema = z.object({ body: z.object({ email: z.string().email(), password: z.string(), businessId: z.string().min(1) }) });
export const resendVerificationSchema = z.object({ body: z.object({ email: z.string().email() }) });
export const forgotPasswordSchema = z.object({ body: z.object({ email: z.string().email() }) });
export const resetPasswordSchema = z.object({ body: z.object({ token: z.string().min(1), password }) });
export const changePasswordSchema = z.object({ body: z.object({ oldPassword: z.string().min(1), newPassword: password }) });
