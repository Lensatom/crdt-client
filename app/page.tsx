import { Button } from "./_components/ui/button";

export default function Home() {

  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-white px-4 py-16 text-black sm:px-6">
      <section className="flex max-w-2xl flex-col items-center text-center">
        <p className="text-sm font-semibold uppercase tracking-widest">
          Collaborative Editor
        </p>

        <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-6xl">
          Write together, without conflicts.
        </h1>

        <p className="mt-6 text-base leading-7 sm:text-lg sm:leading-8">
          A real-time collaborative text editor built on a Conflict-free
          Replicated Data Types (CRDT) model, allowing multiple users write in the same
          notebook at the same time without conflicts.
        </p>

        <Button href="/editor" size="lg" className="mt-10">
          Try it out
        </Button>
      </section>
    </main>
  )
}
