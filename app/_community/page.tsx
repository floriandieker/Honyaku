
import Link from "next/link";
import { MessageCircle, Plus } from "lucide-react";

const discussions = [
  {
    id: 1,
    title: "How do you translate Japanese honorifics?",
    category: "Translation",
    author: "Alex",
    replies: 8,
    time: "2 hours ago",
  },
  {
    id: 2,
    title: "Difference between は and が?",
    category: "Grammar",
    author: "Mika",
    replies: 12,
    time: "Yesterday",
  },
  {
    id: 3,
    title: "Which dictionary do you recommend?",
    category: "Tools",
    author: "Chris",
    replies: 5,
    time: "2 days ago",
  },
];

export default function CommunityPage() {
  return (
    <main className="flex-1 p-6 md:p-10">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-3xl font-bold">
            Community
          </h1>

          <p className="mt-2 text-gray-500">
            Ask questions, share knowledge, and connect with other translators.
          </p>
        </div>

        <button
          type="button"
          className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-white
           hover:bg-green-700 cursor-pointer">

          <Plus size={18} />
          Ask a Question
        </button>

      </div>

      <div className="mt-8 space-y-4">

        {discussions.map((discussion) => (

          <div
            key={discussion.id}
            className="rounded-xl border border-gray-200 bg-white p-5 transition hover:shadow-lg hover:cursor-pointer">

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="font-semibold">
                  {discussion.title}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  By {discussion.author} · {discussion.time}
                </p>
              </div>

              <span className="w-fit rounded-full bg-green-100 px-3 py-1 text-xs text-black">
                {discussion.category}
              </span>

            </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
              <MessageCircle size={16} />
              {discussion.replies} replies
            </div>

          </div>

        ))}

      </div>
        </main>
    )
}