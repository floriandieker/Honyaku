
import NavItems from "./NavItems"
import { Suspense } from "react"
import { logout } from "../actions/auth"
import { verifySession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { CircleUser, MessageCircle } from "lucide-react"
import { connection } from "next/server"
import Link from "next/link"

export default function Header() {
    return (
        <Suspense fallback={<header>Loading...</header>}>
            <HeaderContent />
        </Suspense>
    )
}

export async function HeaderContent() {
    await connection()
    const session = await verifySession()

    const unreadNotifications = session?.userId
        ? await prisma.projectCommentNotification.count({
            where: {
                recipientId: session.userId,
                isRead: false,
            },
        })
        : 0

    return (
        <header className="bg-white flex p-4 items-center justify-between border-2 sticky top-0 right-0 left-0 z-50">
            <div className="flex gap-5 items-center">
                <div className="text-green-800 text-2xl">
                    <img src="/LogoTransparent.png" alt="" />
                </div>

                <nav>
                    <ul className="flex gap-5">
                        <li>
                            <NavItems href="/">Home</NavItems>
                        </li>
                        <li className={!session ? "hidden" : "block"}>
                            <NavItems href="/projects">Projects</NavItems>
                        </li>
                        <li>
                            <NavItems href="/language-libraries">
                                Language libraries
                            </NavItems>
                        </li>
                    </ul>
                </nav>
            </div>

            <div className="flex gap-4 pr-8">
                {session ? (
                    <>
                        <Link
                            href="/notifications"
                            className="relative flex items-center hover:text-green-600"
                            title="Notifications"
                            aria-label={`Notifications${unreadNotifications > 0
                                ? `, ${unreadNotifications} unread`
                                : ""
                                }`}
                        >
                            <MessageCircle size={22} />

                            {unreadNotifications > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-red-500 border-2 border-white" />
                            )}
                        </Link>

                        <CircleUser className="hover:cursor-pointer hover:text-green-600" />

                        <form action={logout}>
                            <button
                                type="submit"
                                className="hover:cursor-pointer hover:text-green-600"
                            >
                                log out
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <div className="hover:cursor-pointer">
                            <NavItems href="/login">Login</NavItems>
                        </div>
                        <div className="hover:cursor-pointer">
                            <NavItems href="/register">Sign up</NavItems>
                        </div>
                    </>
                )}
            </div>
        </header>
    )
}
