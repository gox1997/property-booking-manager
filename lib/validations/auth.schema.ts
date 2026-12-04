import { z } from "zod";

const email = z.string().trim().pipe(z.email("Enter a valid email address"));

export const signInSchema = z.object({
    email,
    password: z.string().min(1, "Password is required"),
});

export const signUpSchema = z
    .object({
        email,
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirm_password: z.string(),
    })
    .refine((v) => v.password === v.confirm_password, {
        message: "Passwords do not match",
        path: ["confirm_password"],
    });
