'use client'
import Link from "next/link"
import { usePathname } from "next/navigation"
export default function NavItems({href, children}: {href: string, children: React.ReactNode}){
    const pathname = usePathname();
    return(
        <>
        <Link href={href} className={`${pathname === href ? "text-green-600" : "hover:text-green-600"}`}>
        {children}
        </Link>
        </>
    )
}