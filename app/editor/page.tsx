"use client";

import { useRouter } from "next/navigation";
import { BiArrowBack, BiPlus } from "react-icons/bi";
import { NotebookCard, NotebookCardSkeleton } from "./_components/notebook-card";
import { Button } from "../_components/ui/button";
import { useCreateDocument, useGetDocuments } from "./_api";

const gridClasses = "grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export default function Notebooks() {
  const router = useRouter();
  const { data: documents, isLoading, isError } = useGetDocuments();
  const createDocument = useCreateDocument();

  const handleCreate = () => {
    createDocument.mutate(
      { name: "Untitled" },
      { onSuccess: (document) => router.push(`/editor/${document.id}`) }
    );
  };

  return (
    <main className="min-h-screen w-full bg-white px-6 py-16 text-black sm:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-3">
            <Button
              href="/"
              variant="ghost"
              size="icon"
              aria-label="Back to home"
              title="Back to home"
              className="-ml-2 shrink-0"
            >
              <BiArrowBack size={24} />
            </Button>
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest">
                Collaborative Editor
              </p>
              <h1 className="mt-2 text-4xl font-extrabold">Public Notebooks</h1>
            </div>
          </div>

          <Button onClick={handleCreate} disabled={createDocument.isPending}>
            {createDocument.isPending ? "Creating..." : <><BiPlus size={18} className="mr-1.5" /> Create notebook</>}
          </Button>
        </header>

        {createDocument.isError && (
          <p className="mt-6 text-sm text-red-600">
            Couldn&apos;t create the notebook. Please try again.
          </p>
        )}

        <section className="mt-12">
          {isLoading ? (
            <ul className={gridClasses}>
              {Array.from({ length: 8 }).map((_, index) => (
                <li key={index}>
                  <NotebookCardSkeleton />
                </li>
              ))}
            </ul>
          ) : isError ? (
            <p className="text-gray-600">Couldn&apos;t load notebooks. Please refresh the page.</p>
          ) : !documents?.length ? (
            <div className="border border-dashed border-gray-400 px-6 py-16 text-center">
              <p className="text-lg font-semibold">No notebooks yet</p>
              <p className="mt-2 text-gray-600">Create one to start writing.</p>
            </div>
          ) : (
            <ul className={gridClasses}>
              {documents.map((document) => (
                <li key={document.id}>
                  <NotebookCard
                    id={document.id}
                    name={document.name}
                    updatedAt={document.updatedAt}
                    preview={document.preview}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

