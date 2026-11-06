import { Button } from "./_components/ui/button";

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
