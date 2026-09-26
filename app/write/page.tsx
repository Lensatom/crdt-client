import Link from "next/link";
import { FiMoreVertical, FiPlus, FiSearch } from "react-icons/fi";

export default function Write() {
  return (
    <main className="w-screen max-w-3xl">
      <section className="w-full flex flex-col gap-4 border-b border-gray-200 pb-6">
        <div className="flex flex-col items-start">
          <h2 className="text-4xl font-extrabold">What's on your mind?</h2>
          <p className="text-gray-500 text-sm">Share your thoughts with the world</p>
          <Link href="/write/1/editor" className="flex items-center bg-black text-white px-4 py-2 rounded-md text-sm mt-3 gap-2"><FiPlus /> New Essay</Link>
        </div>
      </section>
      <section className="py-6">
        <div className="flex justify-between items-end mb-6">
          <h3 className="text-lg font-medium text-gray-800">Your drafts</h3>
          <div className="flex items-center gap-2 border border-gray-200 py-2.5 px-4 rounded-lg">
            <FiSearch className="text-gray-500" size={16} strokeWidth={1} />
            <input placeholder="Search your drafts" className="bg-transparent outline-none text-sm font-light w-60" />
          </div>
        </div>
        <div className="flex py-4">
          <div className="w-28 h-36 bg-[#460000] rounded-md"></div>
          <div className="w-28 h-36 rounded-md border border-gray-300 ml-2"></div>
          <div className="ml-4 flex flex-col justify-between">
            <h4 className="text-xl font-medium text-gray-700">Almost all men in Lagos are mad</h4>
            <div>
              <p className="text-xs text-gray-400 mt-1.5">You</p>
              <p className="text-xs text-gray-400">Alani Pomolekun</p>
            </div>
            <p className="text-xs text-gray-400 mt-auto">Aug 11, 2026</p>
          </div>
          <FiMoreVertical className="text-gray-600 ml-auto" />
        </div>
      </section>
    </main>
  )
}