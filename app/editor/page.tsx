"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCreateDocument, useGetDocuments } from "./_api";

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export default function Documents() {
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
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest">
              Collaborative Editor
            </p>
            <h1 className="mt-3 text-4xl font-extrabold">Documents</h1>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            disabled={createDocument.isPending}
            className="border border-black bg-black px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createDocument.isPending ? "Creating..." : "Create document"}
          </button>
        </header>

        {createDocument.isError && (
          <p className="mt-6 text-sm text-red-600">
            Couldn&apos;t create the document. Please try again.
          </p>
        )}

        <section className="mt-12">
          {isLoading ? (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <li key={index} className="h-40 animate-pulse border border-gray-200 bg-gray-100" />
              ))}
            </ul>
          ) : isError ? (
            <p className="text-gray-600">Couldn&apos;t load documents. Please refresh the page.</p>
          ) : !documents?.length ? (
            <div className="border border-dashed border-gray-400 px-6 py-16 text-center">
              <p className="text-lg font-semibold">No documents yet</p>
              <p className="mt-2 text-gray-600">Create one to start writing.</p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {documents.map((document) => (
                <li key={document.id}>
                  <Link
                    href={`/editor/${document.id}`}
                    className="flex h-40 flex-col justify-between border border-black p-5 transition-colors hover:bg-black hover:text-white"
                  >
                    <h2 className="line-clamp-2 text-lg font-bold break-words">
                      {document.name}
                    </h2>
                    <p className="text-sm opacity-70">
                      Updated {formatDate(document.updatedAt)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
