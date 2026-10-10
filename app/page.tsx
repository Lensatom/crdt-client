import Link from "next/link";

export default function Home() {

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-white px-6 text-black">
      <section className="flex max-w-2xl flex-col items-center text-center">
        <p className="text-sm font-semibold uppercase tracking-widest">
          Collaborative Editor
        </p>

        <h1 className="mt-6 text-5xl font-extrabold leading-tight sm:text-6xl">
          Write together, without conflicts.
        </h1>

        <p className="mt-6 text-lg leading-8">
          A real-time collaborative text editor built on a Conflict-free
          Replicated Data Types (CRDT) model, so everyone can write in the same
          document at the same time.
        </p>

        <Link
          href="/editor"
          className="mt-10 border border-black bg-black px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-white hover:text-black"
        >
          Try it out
        </Link>
      </section>
    </main>
  )
}
