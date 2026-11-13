export const LANGUAGES = [
    // `code` is what is stored in the database, `label` is what users see
    { code: "EN", label: "EN", name: "English" },
    { code: "JA", label: "JP", name: "Japanese" },
    { code: "DE", label: "DE", name: "German" },
] as const

export function getLanguageName(code: string): string {
    return LANGUAGES.find((language) => language.code === code)?.name ?? code
}

export function getLanguageLabel(code: string): string {
    return LANGUAGES.find((language) => language.code === code)?.label ?? code
}

export function isLanguageCode(code: string): boolean {
    return LANGUAGES.some((language) => language.code === code)
}
