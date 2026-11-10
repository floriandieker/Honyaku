
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

type SavedPage = {
    id: string
    pageNumber: number
    imageUrl: string
    originalText: string
    translations: {
        language: string
        translatedText: string
    }[]
}

type ProjectViewerProps = {
    pages: SavedPage[]
}

export default function ProjectViewer({
    pages,
}: ProjectViewerProps) {
    const router = useRouter()

    const [currentIndex, setCurrentIndex] = useState(0)
    const [selectedLanguage, setSelectedLanguage] = useState('EN')

    if (pages.length === 0) {
        return (
            <div className="flex flex-col gap-4">
                <button
                    type="button"
                    onClick={() => router.push('/projects')}
                    title="Back to projects"
                    aria-label="Back to projects"
                    className="flex items-center gap-2 w-fit text-gray-700 hover:text-green-600"
                >
                    <ArrowLeft size={20} />
                    <span>Projects</span>
                </button>

                <p className="text-gray-500">
                    This project has no pages yet.
                </p>
            </div>
        )
    }

    const currentPage = pages[currentIndex]

    const availableLanguages = Array.from(
        new Set(
            pages.flatMap((page) =>
                page.translations.map((translation) => translation.language)
            )
        )
    )

    const selectedTranslation = currentPage.translations.find(
        (translation) => translation.language === selectedLanguage
    )

    const displayedText =
        selectedLanguage === 'ORIGINAL'
            ? currentPage.originalText
            : selectedTranslation?.translatedText ?? ''

    const heading =
        selectedLanguage === 'ORIGINAL'
            ? 'Original text'
            : `Translation (${selectedLanguage})`

    return (
        <div className="flex flex-col gap-4 w-full">

            <button
                type="button"
                onClick={() => router.push('/projects')}
                title="Back to projects"
                aria-label="Back to projects"
                className="flex items-center gap-2 w-fit text-gray-700 hover:text-green-600 hover:cursor-pointer"
            >
                <ArrowLeft size={20} />
                <span>Projects</span>
            </button>

            <div className="flex flex-col lg:flex-row gap-4 px-4 pr-1 w-full">

                <div className="flex flex-col gap-2 min-w-0 flex-[1.85]">
                    <h2 className="font-bold">
                        Page {currentPage.pageNumber}
                    </h2>

                    <div className="flex w-full h-[600px] border-2 items-center justify-center overflow-hidden">
                        <img
                            src={currentPage.imageUrl}
                            alt={`Page ${currentPage.pageNumber}`}
                            className="w-full h-full object-contain"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2 min-w-0 flex-1">

                    <h2 className="font-bold">
                        {heading}
                    </h2>

                    <div className="flex gap-3 w-full">

                        <textarea
                            value={displayedText}
                            readOnly
                            placeholder="No translation available for this page."
                            className="border-2 flex-1 min-w-0 h-[600px] p-4 resize-y"
                        />

                        <div className="flex flex-col gap-2">

                            <button
                                type="button"
                                onClick={() => setSelectedLanguage('ORIGINAL')}
                                className={`px-4 py-2 rounded-lg border ${
                                    selectedLanguage === 'ORIGINAL'
                                        ? 'bg-green-600 text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                Original
                            </button>

                            {availableLanguages.map((language) => (
                                <button
                                    key={language}
                                    type="button"
                                    onClick={() => setSelectedLanguage(language)}
                                    className={`px-4 py-2 rounded-lg border ${
                                        selectedLanguage === language
                                            ? 'bg-green-600 text-white'
                                            : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                                >
                                    {language}
                                </button>
                            ))}

                        </div>

                    </div>

                </div>

            </div>

            <div className="flex items-center justify-center gap-6">

                <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => prev - 1)}
                    disabled={currentIndex === 0}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Previous
                </button>

                <span className="font-bold">
                    Page {currentIndex + 1} of {pages.length}
                </span>

                <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => prev + 1)}
                    disabled={currentIndex === pages.length - 1}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Next
                </button>

            </div>

        </div>
    )
}
