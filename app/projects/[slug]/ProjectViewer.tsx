
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ImageIcon, Bookmark, BookmarkCheck } from 'lucide-react'
import { setPageBookmark, removePageBookmark } from './actions'
import ImageWithPlaceholder from "@/app/_components/ImageWithPlaceholder"
import { LANGUAGES, getLanguageLabel, getLanguageName } from "@/lib/languages"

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
    projectId: string
    // Page the current user bookmarked in this project
    bookmarkedPageId?: string | null
    pages: SavedPage[]
    coverImageUrl?: string | null
    originalLanguage?: string | null
    // Language chosen on a project card (e.g. "DE" or "ORIGINAL")
    initialLanguage?: string | null
}

type Slide = SavedPage & { isCover: boolean }

export default function ProjectViewer({
    projectId,
    bookmarkedPageId = null,
    pages,
    coverImageUrl = null,
    originalLanguage = null,
    initialLanguage = null,
}: ProjectViewerProps) {
    const router = useRouter()

    // Slide index of a page (the cover, if any, is slide 0)
    const coverOffset = coverImageUrl ? 1 : 0
    function slideIndexOf(pageId: string | null) {
        const pageIndex = pages.findIndex((page) => page.id === pageId)
        return pageIndex === -1 ? -1 : pageIndex + coverOffset
    }

    // Start on the bookmarked page; otherwise skip the cover when a language
    // was picked on the card, so the text is visible right away
    const [currentIndex, setCurrentIndex] = useState(() => {
        const bookmarkIndex = slideIndexOf(bookmarkedPageId)
        if (bookmarkIndex !== -1) return bookmarkIndex

        return initialLanguage && coverImageUrl && pages.length > 0 ? 1 : 0
    })

    const [bookmarkId, setBookmarkId] = useState(bookmarkedPageId)
    const [isSavingBookmark, startBookmarkTransition] = useTransition()
    // Languages that have at least one non-empty translation
    const availableLanguages = Array.from(
        new Set(
            pages.flatMap((page) =>
                page.translations
                    .filter((translation) => translation.translatedText.trim() !== '')
                    .map((translation) => translation.language)
            )
        )
    )

    // Default: English if translated, otherwise another translated language,
    // but never the project's original language
    const translatedLanguages = availableLanguages.filter(
        (language) => language !== originalLanguage
    )
    const defaultLanguage =
        LANGUAGES.map((language) => language.code).find((code) =>
            translatedLanguages.includes(code)
        ) ??
        translatedLanguages[0] ??
        'ORIGINAL'

    const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage ?? defaultLanguage)

    // The cover is shown first (like in the editor), followed by the pages
    const slides: Slide[] = [
        ...(coverImageUrl
            ? [{
                id: 'cover',
                pageNumber: 0,
                imageUrl: coverImageUrl,
                originalText: '',
                translations: [],
                isCover: true,
            }]
            : []),
        ...pages.map((page) => ({ ...page, isCover: false })),
    ]

    if (slides.length === 0) {
        return (
            <div className="flex flex-col gap-4">
                <button
                    type="button"
                    onClick={() => router.push('/projects/my-projects')}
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

    const currentPage = slides[currentIndex]
    const isCover = currentPage.isCover

    const isCurrentPageBookmarked = !isCover && bookmarkId === currentPage.id
    const bookmarkedPage = pages.find((page) => page.id === bookmarkId)

    function toggleBookmark() {
        if (isCover) return

        const previousBookmarkId = bookmarkId
        const pageId = currentPage.id

        // Update the button right away, roll back if saving fails
        setBookmarkId(isCurrentPageBookmarked ? null : pageId)

        startBookmarkTransition(async () => {
            const result = isCurrentPageBookmarked
                ? await removePageBookmark(projectId)
                : await setPageBookmark(projectId, pageId)

            if ('error' in result) {
                setBookmarkId(previousBookmarkId)
                alert(result.error)
            }
        })
    }

    const selectedTranslation = currentPage.translations.find(
        (translation) => translation.language === selectedLanguage
    )

    const displayedText =
        selectedLanguage === 'ORIGINAL'
            ? currentPage.originalText
            : selectedTranslation?.translatedText ?? ''

    const heading =
        selectedLanguage === 'ORIGINAL'
            ? originalLanguage
                ? `Original text (${getLanguageName(originalLanguage)})`
                : 'Original text'
            : `Translation (${getLanguageName(selectedLanguage)})`

    return (
        <div className="flex flex-col gap-4 w-full">

            <button
                type="button"
                onClick={() => router.push('/projects/my-projects')}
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
                        {isCover ? 'Cover' : `Page ${currentPage.pageNumber}`}
                    </h2>

                    <div className="flex w-full h-[600px] border-2 items-center justify-center overflow-hidden">
                        <ImageWithPlaceholder
                            src={currentPage.imageUrl}
                            wrapperClassName="w-full h-full"
                            className="w-full h-full object-contain"
                            placeholder={<ImageIcon size={48} />}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2 min-w-0 flex-1">

                    <h2 className="font-bold">
                        {heading}
                    </h2>

                    <div className="flex gap-3 w-full">

                        <textarea
                            value={isCover ? '' : displayedText}
                            readOnly
                            disabled={isCover}
                            placeholder={isCover ? 'Cover has no text' : 'No translation available for this page.'}
                            className={`border-2 flex-1 min-w-0 h-[600px] p-4 resize-y ${isCover ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                        />

                        <div className="flex flex-col gap-2">

                            <button
                                type="button"
                                onClick={toggleBookmark}
                                disabled={isCover || isSavingBookmark}
                                aria-pressed={isCurrentPageBookmarked}
                                aria-label={isCurrentPageBookmarked ? 'Remove bookmark' : 'Bookmark this page'}
                                title={
                                    isCover
                                        ? 'The cover cannot be bookmarked'
                                        : isCurrentPageBookmarked
                                            ? 'Remove bookmark'
                                            : 'Bookmark this page'
                                }
                                className={`flex items-center justify-center py-2 rounded-lg border disabled:opacity-40 ${
                                    isCurrentPageBookmarked
                                        ? 'bg-green-600 text-white border-green-600 hover:bg-green-700'
                                        : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {isCurrentPageBookmarked
                                    ? <BookmarkCheck size={20} />
                                    : <Bookmark size={20} />}
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectedLanguage('ORIGINAL')}
                                disabled={isCover}
                                className={`px-4 py-2 rounded-lg border disabled:opacity-40 ${
                                    selectedLanguage === 'ORIGINAL'
                                        ? 'bg-green-600 text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {originalLanguage ? getLanguageLabel(originalLanguage) : 'Original'}
                            </button>

                            {availableLanguages.map((language) => (
                                <button
                                    key={language}
                                    type="button"
                                    onClick={() => setSelectedLanguage(language)}
                                    disabled={isCover}
                                    className={`px-4 py-2 rounded-lg border disabled:opacity-40 ${
                                        selectedLanguage === language
                                            ? 'bg-green-600 text-white'
                                            : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                                >
                                    {getLanguageLabel(language)}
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
                    {isCover
                        ? 'Cover'
                        : `Page ${currentIndex + (coverImageUrl ? 0 : 1)} of ${pages.length}`}
                </span>

                <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => prev + 1)}
                    disabled={currentIndex === slides.length - 1}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Next
                </button>

            </div>

            {bookmarkedPage && !isCurrentPageBookmarked && (
                <div className="flex justify-center">
                    <button
                        type="button"
                        onClick={() => setCurrentIndex(slideIndexOf(bookmarkedPage.id))}
                        className="flex items-center gap-1 text-sm text-green-700 hover:underline"
                    >
                        <BookmarkCheck size={16} />
                        Go to bookmark (Page {bookmarkedPage.pageNumber})
                    </button>
                </div>
            )}

        </div>
    )
}
