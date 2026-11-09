import * as z from 'zod'

export type SignupFormState =
  | {
        errors?: {
        userName?: string[];
        email?: string[];
        password?: string[];
        confirmPassword?: string[];
      }
      message?: string
    }
  | undefined

export const SignupFormSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, { error: 'Please enter a username' })
    .min(2, { error: 'Username must be at least 2 characters long.' }),
  email: z.email({ error: 'Please enter a valid email.' }).trim(),
  password: z
    .string()
    .min(1, { error: 'Please enter a password' })
    .min(8, { error: 'The password has to be at least 8 characters long' })
    .regex(/[a-zA-Z]/, { error: 'Include at least one letter.' })
    .regex(/[0-9]/, { error: 'Include at least one number.' })
    .regex(/[^a-zA-Z0-9]/, {
    error: 'Include at least one special character.',
}),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  error: 'Passwords do not match. ',
  path: ['confirmPassword']

});
export type LoginFormState =
| {
      errors?: {
        userName?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

export const LoginFormSchema = z.object({
  loginID: z
    .string()
    .trim()
    .min(1, {error: "Please enter your username or email"}),

password: z
    .string()
    .min(1, {error: "Please enter your password"})
});