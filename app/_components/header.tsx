"use client";
import Link from "next/link";
import { FiBell } from "react-icons/fi";
import { usePathname } from "next/navigation";

export function Header() {
  const activeRoute = usePathname();

  const navs = [
    {
      name: "Discover",
      path: "/",
    },
    {
      name: "Library",
      path: "/library",
    },
    {
      name: "Write",
      path: "/write",
    }
  ]

  if (activeRoute.includes("editor")) return null

  return (
    <header className="fixed z-50 w-screen h-20 border-b border-gray-200 backdrop-blur-md bg-white/50 flex justify-center">
      <div className="flex justify-between items-center px-6 w-full max-w-7xl">
        <h1 className="text-2xl font-bold">Poolongo</h1>
        <nav>
          <ul className="flex items-center gap-10">
            {navs.map((nav) => {
              const isActive = activeRoute === nav.path;
              return (
                <li key={nav.name} className="relative flex flex-col items-center">
                  <Link
                    href={nav.path}
                    className={`${isActive ? "text-gray-800" : "text-gray-500 hover:text-gray-800"}`}
                  >
                    {nav.name}
                  </Link>
                  {isActive && <Scribble />}
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="flex gap-4 items-center">
          <FiBell size={20} color="#727272" />
          <div className="h-8 w-8 rounded-full bg-gray-200"></div>
        </div>
      </div>
    </header>
  )
}

function Scribble() {
  return (
    <div className="absolute -bottom-2">
      <svg
        viewBox="0 0 300 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-12"
      >
        <path
          d="M10 45 C40 15, 70 65, 100 40 S160 20, 190 45 S240 65, 290 30"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          className="scribble"
        />
      </svg>
    </div>
  )
}