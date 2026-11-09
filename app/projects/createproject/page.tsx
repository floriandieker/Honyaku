
'use client'

import { Trash } from "lucide-react"
import { useRef, useState } from "react"

type SavedPage = {
    id: string
    imageUrl: string
    text: string
}

export default function Community(){

    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [pageText, setPageText] = useState("")
    const [savedPages, setSavedPages] = useState<SavedPage[]>([])

    const fileInputRef = useRef<HTMLInputElement>(null)

    function savePage() {
        if (!selectedFile) return

        const newPage: SavedPage = {
            id: crypto.randomUUID(),
            imageUrl: URL.createObjectURL(selectedFile),
            text: pageText
        }

        setSavedPages([...savedPages, newPage])

        setSelectedFile(null)
        setPageText("")

        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    function deletePage(id: string) {
        const page = savedPages.find(page => page.id === id)

        if (page) {
            URL.revokeObjectURL(page.imageUrl)
        }

        setSavedPages(savedPages.filter(page => page.id !== id))
    }

    function clearInput() {
        setSelectedFile(null)
        setPageText("")

        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    return(
       <main className="flex-1 p-2">
       <div className="flex flex-col items-center justify-center w-full gap-2.5">
            <div className="flex gap-2.5">
                <label
                htmlFor="page-upload"
                className="flex w-210 h-150 border-2 items-center justify-center overflow-hidden relative">

                        {selectedFile ? (
                            <img
                                src={URL.createObjectURL(selectedFile)}
                                alt="Selected page"
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-4xl">+</span>
                                <span>ad a page</span>
                            </div>
                        )}

                        <input
                        ref={fileInputRef}
                        id="page-upload"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                        className="hidden" />
                </label>

                <textarea
                    placeholder="ad text"
                    value={pageText}
                    onChange={(e) => setPageText(e.target.value)}
                    className="border-2 w-90 p-4"
                />
            </div>

            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={savePage}
                    className="bg-green-400 w-24 rounded-lg font-bold">
                    safe
                </button>

                <button
                    type="button"
                    onClick={clearInput}
                    className="bg-red-600 w-24 flex gap-1 rounded-lg p-2 font-bold">
                    <Trash />
                    <span>
                        delet
                    </span>
                </button>
            </div>

            {/* Saved pages */}
            <div className="flex flex-col w-full gap-2.5 mt-4">
                {savedPages.map((page, index) => (
                    <div key={page.id} className="border-2 w-full min-h-24 flex items-center gap-4 p-2">

                        <img
                            src={page.imageUrl}
                            alt={`Page ${index + 1}`}
                            className="w-16 h-20 object-contain"
                        />

                        <div className="flex-1">
                            <p>Page {index + 1}</p>
                            <p className="text-sm">{page.text}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => deletePage(page.id)}
                            className="bg-red-600 p-2 rounded-lg">
                            <Trash />
                        </button>
                    </div>
                ))}
            </div>

        </div>
        </main>
    )
}
