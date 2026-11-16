
'use client'

import { signup } from '@/app/actions/auth'
import { useActionState } from 'react';

export default function Register() {
    const [state, action, pending] = useActionState(signup, undefined);

    return (
        <main className="flex-1 p-4">
            <form action={action} className="flex flex-col gap-4" noValidate>
                <div className="flex gap-4">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="username">Username</label>
                        <input
                            name="username"
                            type="text"
                            id="username"
                            placeholder="Enter your username"
                            className="w-100 rounded-lg border p-3 outline-none focus:border-green-600"
                            required
                        />
                        {state?.errors?.username && (
                            <p className="text-sm text-red-600">
                                {state.errors.username[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="mail">E-Mail</label>
                        <input
                            name="email"
                            type="email"
                            id="mail"
                            placeholder="E-Mail"
                            className="w-100 rounded-lg border p-3 outline-none focus:border-green-600"
                            required
                        />
                        {state?.errors?.email && (
                            <p className="text-sm text-red-600">
                                {state.errors.email[0]}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="password">Password</label>
                        <input
                            name="password"
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            required
                            className="w-100 rounded-lg border p-3 outline-none focus:border-green-600"
                        />
                        {state?.errors?.password && (
                            <p className="text-sm text-red-600">
                                {state.errors.password[0]}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="confirm-password">Confirm Password</label>
                        <input
                            name="confirmPassword"
                            type="password"
                            id="confirm-password"
                            placeholder="Confirm your password"
                            required
                            className="w-100 rounded-lg border p-3 outline-none focus:border-green-600"
                        />
                        {state?.errors?.confirmPassword && (
                            <p className="text-sm text-red-600">
                                {state.errors.confirmPassword[0]}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex gap-2">
                    <a
                        href="/login"
                        className="text-sm text-blue-600 hover:cursor-pointer hover:underline"
                    >
                        Already have an account? Login
                    </a>
                </div>

                {state?.message && (
                    <p className="text-sm">
                        {state.message}
                    </p>
                )}

                <button
                    disabled={pending}
                    type="submit"
                    className="h-10 w-90 rounded-lg border bg-green-600 text-white hover:cursor-pointer hover:bg-green-700"
                >
                    Register
                </button>
            </form>
        </main>
    );
}
