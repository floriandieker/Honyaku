import Link from "next/link"
import { getLanguageLabel, getLanguageName } from "@/lib/languages"

type ProjectWithTranslations = {
    pages: { translations: { language: string }[] }[]
}

// Unique, sorted language codes that have at least one translation in the project
export function getProjectLanguages(project: ProjectWithTranslations): string[] {
    return Array.from(
        new Set(
            project.pages.flatMap((page) =>
                page.translations.map((translation) => translation.language)
            )
        )
    ).sort()
}

type LanguageBadgesProps = {
    projectNumber: number
    originalLanguage: string | null
    languages: string[]
}

// Each badge opens the viewer with that language preselected
export default function LanguageBadges({
    projectNumber,
    originalLanguage,
    languages,
}: LanguageBadgesProps) {
    const translations = languages.filter((language) => language !== originalLanguage)

    return (
        <div className="flex flex-wrap items-center gap-1">
            {originalLanguage ? (
                <Link
                    href={`/projects/${projectNumber}?lang=ORIGINAL`}
                    title={`Original language: ${getLanguageName(originalLanguage)}`}
                    className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200"
                >
                    Original: {getLanguageLabel(originalLanguage)}
                </Link>
            ) : (
                <Link
                    href={`/projects/${projectNumber}?lang=ORIGINAL`}
                    title="Original language not set"
                    className="text-xs px-2 py-0.5 rounded-full text-gray-400 border border-dashed border-gray-300 hover:bg-gray-100"
                >
                    Original: not set
                </Link>
            )}

            {translations.map((language) => (
                <Link
                    key={language}
                    href={`/projects/${projectNumber}?lang=${language}`}
                    title={`Read in ${getLanguageName(language)}`}
                    className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                >
                    {getLanguageLabel(language)}
                </Link>
            ))}

            {translations.length === 0 && (
                <span className="text-xs text-gray-400">No translations yet</span>
            )}
        </div>
    )
}
