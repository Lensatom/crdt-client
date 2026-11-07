import type { Metadata } from "next";
import { Button } from "./_components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-white px-4 py-16 text-black sm:px-6">
      <section className="flex max-w-xl flex-col items-center text-center">
        <p className="text-sm font-semibold tracking-widest">Not Found</p>

        <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-6xl">
          This page went blank.
        </h1>

        <p className="mt-6 text-base leading-7 sm:text-lg sm:leading-8">
          The page or notebook you&apos;re looking for doesn&apos;t exist, or it may have been
          deleted. Check the link, or head back to your notebooks.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button href="/editor" size="lg">
            Go to notebooks
          </Button>
        </div>
      </section>
    </main>
  );
}
