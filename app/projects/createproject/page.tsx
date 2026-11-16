
'use client'

import { createProject } from "./actions"
import { X } from "lucide-react"
import { useRef, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { LANGUAGES } from "@/lib/languages"

export default function CreateProject() {
    const router = useRouter()

    const [coverImage, setCoverImage] = useState<File | null>(null)
    const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null)

    const coverInputRef = useRef<HTMLInputElement>(null)

    const [projectName, setProjectName] = useState("")
    const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE">("PRIVATE")
    const [originalLanguage, setOriginalLanguage] = useState("")

    useEffect(() => {
        if (!coverImage) {
            setCoverPreviewUrl(null)
            return
        }

        const url = URL.createObjectURL(coverImage)
        setCoverPreviewUrl(url)

        return () => {
            URL.revokeObjectURL(url)
        }
    }, [coverImage])

    async function handleCreateProject() {
        const result = await createProject(
            projectName,
            visibility,
            coverImage,
            originalLanguage || null
        )

        if (result.error) {
            alert(result.error)
            return
        }

        console.log("Project ID:", result.projectId)
        router.push(`/projects/${result.projectNumber}/edit`)
    }

    function clearCoverImage() {
        setCoverImage(null)

        if (coverInputRef.current) {
            coverInputRef.current.value = ""
        }
    }

    return (
        <main className="flex-1 p-2">
            <div className="flex flex-col items-center justify-center w-full gap-4">

                <div className="flex flex-col sm:flex-row gap-6 items-start">

                    {/* Project cover */}
                    <div className="flex flex-col items-center gap-2">
                        <h2 className="font-bold">Project cover</h2>

                        <label
                            htmlFor="cover-upload"
                            className="flex w-64 aspect-[210/297] border-2 rounded-lg items-center justify-center overflow-hidden relative cursor-pointer"
                        >
                            {coverPreviewUrl ? (
                                <img
                                    src={coverPreviewUrl}
                                    alt="Project cover preview"
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <div className="flex flex-col items-center gap-2">
                                    <span className="font-bold text-4xl">+</span>
                                    <span>Select cover image</span>
                                </div>
                            )}

                            <input
                                ref={coverInputRef}
                                id="cover-upload"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) => setCoverImage(e.target.files?.[0] ?? null)}
                                className="hidden"
                            />
                        </label>

                        {coverImage && (
                            <div className="flex items-center gap-2">
                                <p className="text-sm truncate max-w-48">
                                    {coverImage.name}
                                </p>

                                <button
                                    type="button"
                                    onClick={clearCoverImage}
                                    aria-label="Remove cover image"
                                    className="bg-red-600 hover:bg-red-700 text-white p-1 rounded"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        <p className="text-sm text-gray-500">
                            JPG, PNG or WebP. Maximum 6 MB.
                        </p>
                    </div>

                    {/* Project name and visibility */}
                    <div className="flex flex-col gap-3 w-64 pt-8">
                        <input
                            type="text"
                            placeholder="Project name"
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            className="border-2 p-2 rounded-lg w-full"
                        />

                        <select
                            value={visibility}
                            onChange={(e) => setVisibility(e.target.value as "PUBLIC" | "PRIVATE")}
                            className="border-2 p-2 rounded-lg w-full"
                        >
                            <option value="PRIVATE">Private</option>
                            <option value="PUBLIC">Public</option>
                        </select>

                        <select
                            value={originalLanguage}
                            onChange={(e) => setOriginalLanguage(e.target.value)}
                            className="border-2 p-2 rounded-lg w-full"
                        >
                            <option value="">Original language…</option>
                            {LANGUAGES.map((language) => (
                                <option key={language.code} value={language.code}>
                                    {language.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Create and cancel buttons */}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => router.push("/projects/my-projects")}
                        className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg font-bold"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleCreateProject}
                        className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg font-bold"
                    >
                        Create Project
                    </button>
                </div>

            </div>
        </main>
    )
}
