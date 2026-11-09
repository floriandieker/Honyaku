
import Link from "next/link";
import { BookOpen } from "lucide-react";

const languages = [
    {
        name: "Japanese",
        description: "Japanese vocabulary and grammar resources.",
        flag: "🇯🇵",
        href: "/library/japanese",
    },
    {
        name: "German",
        description: "German vocabulary and grammar resources.",
        flag: "🇩🇪",
        href: "/library/german",
    },
    {
        name: "English",
        description: "English vocabulary and grammar resources.",
        flag: "🇬🇧",
        href: "/library/english",
    },

];

export default function LibraryPage() {
  return (
    <main className="flex-1 p-6 md:p-10">

      <h1 className="text-3xl font-bold">
        Language Library
      </h1>

      <p className="mt-2 text-gray-500">
        Explore vocabulary and grammar resources for different languages.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

        {languages.map((language) => (

          <Link
            key={language.name}
            href={language.href}
            className="rounded-xl border p-6 transition hover:cursor-pointer hover:shadow-lg">

            <span className="text-4xl">
              {language.flag}
            </span>

            <h2 className="mt-4 text-xl font-semibold">
              {language.name}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {language.description}
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm font-medium text-blue-600">
              <BookOpen size={17} />
              Explore Library
            </div>

          </Link>

        ))}

      </div>

    </main>
  );
}
