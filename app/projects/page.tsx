import Link from "next/link"
import { verifySession } from "@/lib/session"
import { Suspense } from "react";

export default function Projects() {
    return (
        <Suspense fallback={<p>Loading projects...</p>}>
            <ProjectsContent />
        </Suspense>
    );
}

export async function ProjectsContent(){
    const session = await verifySession();

    if(!session){
        return(
        <main className="flex-1 flex flex-col p-4 gap-4">
        <h1 className="text-2xl font-bold"> Projects</h1>
        <div className="flex flex-col gap-1">
            <p>
                You need to login in to enter this page.
            </p>
            <div className="flex gap-1">
                <span>
                    <Link href="/login" className="hover:cursor-pointer text-blue-600"> login </Link>
                </span>
                <span>or</span>
                <span>
                     <Link href="/register" className="hover:cursor-pointer text-blue-600"> register </Link>
                </span>
            </div>
        </div>
        </main>
        )
    }
    return(
        <main className="flex-1 flex flex-col p-4 gap-4">
        <h1>Create and manage your Projects</h1>
        <div className="p-4 border-2 hover:cursor-pointer hover:bg-green-600" title="create a new project">
            <Link href="projects/createproject">
                <div className="flex gap-2 ">
                    <span className="font-extrabold">+</span>
                    <span>new project</span>
                </div>
            </Link>
        </div>
        </main>
    )
}