
'use client'

import Link from "next/link";
import { login } from "@/app/actions/auth";
import { useActionState } from "react";
import PasswordInput from "@/app/_components/PasswordInput";

export default function Login() {
    const [state, action, pending] = useActionState(login, undefined);

    return (
        <main className="flex-1 p-4">
            <form
                action={action}
                className="flex flex-col gap-3 w-100"
                noValidate
            >
                <div className="flex flex-col gap-2">
                    <label htmlFor="loginID">
                        Username or Mail
                    </label>

                    <input
                        type="text"
                        name="loginID"
                        id="loginID"
                        className="border rounded-lg p-4 focus:border-green-500"
                        placeholder="Enter your username or email"
                    />

                    {state?.errors?.loginID && (
                        <p className="text-sm text-red-600">
                            {state.errors.loginID[0]}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label htmlFor="password">
                        Password
                    </label>

                    <div className="flex flex-col p-2">
                        <PasswordInput
                            name="password"
                            id="password"
                            placeholder="Enter your password"
                            className="w-full border rounded-lg focus:border-green-500 p-4"
                            required
                        />

                        {state?.errors?.password && (
                            <p className="text-sm text-red-600">
                                {state.errors.password[0]}
                            </p>
                        )}

                        <div className="flex gap-4">
                            <input type="checkbox" id="rememberMe" />
                            <label htmlFor="rememberMe" className="text-gray-400">
                                Remember me
                            </label>
                            <a href="#" className="text-blue-600">
                                Forgot your password?
                            </a>
                        </div>
                    </div>
                </div>

                {state?.message && (
                    <p className="text-sm text-red-600">
                        {state.message}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={pending}
                    className="bg-green-600 text-white rounded-lg h-10 w-20
                    hover:cursor-pointer hover:bg-green-700 hover:text-sm transition"
                >
                    Login
                </button>

                <div>
                    <Link href="/register">
                        Don&apos;t have an account?
                    </Link>
                    <a href="/register" className="text-blue-600">
                        Sign up
                    </a>
                </div>
            </form>
        </main>
    );
}
