
import Link from "next/link"

export const instant = false

export default function Home() {
    return (
        <main className="flex-1 flex flex-col gap-8">
            <section className="flex flex-col bg-green-300 rounded-b-2xl p-4 mx-2 items-center justify-center font-bold">
                <h1 className="text-5xl">Honyaku.com</h1>

                <div className="p-5 text-center text-xl">
                    <p>
                        Your translation journey starts here.
                    </p>
                    <p>
                        Organize your projects, improve your Japanese,
                        and connect with other translation enthusiasts.
                    </p>
                </div>
            </section>

            <section className="flex flex-col items-center justify-center font-bold gap-2">
                <h2 className="text-4xl">
                    Everything you need for your translation project
                </h2>

                <div className="grid grid-cols-1 mt-4 gap-5 w-full">
                    <div className="relative p-4 mx-auto w-full max-w-4xl overflow-hidden rounded-2xl shadow-lg border-2">
                        <div className="w-100 h-95">
                            <img
                                src="/Files.jpg"
                                alt="Create Projects preview"
                                className="block w-full h-auto"
                            />
                        </div>

                        <div className="absolute text-4xl right-35 top-40">
                            Create Projects
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-2xl shadow-lg border-2">
                        <div className="w-100 h-95">
                            <img
                                src="/Library.jpg"
                                alt="Language Libraries preview"
                                className="block w-full h-auto"
                            />
                        </div>

                        <div className="absolute text-4xl right-30 top-40">
                            Language Libraries
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-2xl shadow-lg border-2">
                        <div className="w-100 h-95">
                            <img
                                src="/onlineCommunity.jpg"
                                alt="Translation Community preview"
                                className="block w-full h-auto"
                            />
                        </div>

                        <div className="absolute text-4xl right-15 top-40">
                            Translation Community
                        </div>
                    </div>
                </div>

                <div className="m-2 mb-10">
                    <Link
                        href="/register"
                        className="inline-block border-2 bg-amber-400 p-4 rounded-2xl hover:scale-120 transition-transform"
                    >
                        Register Now
                    </Link>
                </div>
            </section>
        </main>
    )
}
