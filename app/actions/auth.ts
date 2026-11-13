
'use server'

import { prisma } from '@/lib/prisma'
import { createSession, deleteSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import {
    SignupFormSchema,
    SignupFormState,
    LoginFormSchema,
    LoginFormState,
} from '@/lib/definitions'
import argon2 from 'argon2'

export async function signup(state: SignupFormState, formData: FormData) {
    console.log("Signup Server Action wurde aufgerufen!");

    const validatedFields = SignupFormSchema.safeParse({
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { username, email, password } = validatedFields.data;

    try {
        const hashedPassword = await argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 64 * 1024,
            timeCost: 3,
            parallelism: 1,
        });

        await prisma.user.create({
            data: {
                username,
                email,
                passwordHash: hashedPassword,
            },
        });

        return {
            message: "Account created successfully!",
        };
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return {
                message: "Username or email already exists.",
            };
        }

        console.error("Registration error:", error);

        return {
            message: "An error occurred while creating your account",
        };
    }
}

export async function login(state: LoginFormState, formData: FormData) {
    const validatedFields = LoginFormSchema.safeParse({
        loginID: formData.get("loginID"),
        password: formData.get("password"),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { loginID, password } = validatedFields.data;

    const user = await prisma.user.findFirst({
        where: {
            OR: [
                { username: loginID },
                { email: loginID },
            ],
        },
    });

    if (!user) {
        return {
            message: "Invalid username or password.",
        };
    }

    const passwordMatch = await argon2.verify(
        user.passwordHash,
        password
    );

    if (!passwordMatch) {
        return {
            message: "Invalid username or password.",
        };
    }

    await createSession(user.id);

    redirect("/projects/my-projects");
}

export async function logout() {
    await deleteSession();
    redirect("/");
}
