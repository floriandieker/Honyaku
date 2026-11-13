// Fixed locale and time zone so server and browser render the same text
// (otherwise React reports a hydration mismatch).
const dateTimeFormat = new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Berlin",
})

export function formatDateTime(date: Date | string): string {
    return dateTimeFormat.format(new Date(date))
}
