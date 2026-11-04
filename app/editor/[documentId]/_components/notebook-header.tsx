"use client";

import { useState } from "react";
import { BiShareAlt } from "react-icons/bi";
import { Button } from "@/app/_components/ui/button";
import { useUpdateDocument } from "../_api";
import { ShareDialog } from "./share-dialog";

const FALLBACK_NAME = "Untitled";

interface NotebookHeaderProps {
  notebookId: string;
  name?: string;
  isLoading?: boolean;
  // Called when the user presses Enter in the title, to jump into the notebook.
  onDone?: () => void;
}

export function NotebookHeader({ notebookId, name, isLoading, onDone }: NotebookHeaderProps) {
  const [isShareOpen, setIsShareOpen] = useState(false);

  return (
    <header className="flex items-center gap-4 border-b border-gray-400/50 pb-2">
      <div className="min-w-0 flex-1 px-4">
        {isLoading ? (
          <div className="h-10 w-1/2 animate-pulse bg-gray-100" />
        ) : (
          // `key` resets the input whenever the saved name changes elsewhere.
          <NotebookTitle key={name} notebookId={notebookId} name={name ?? ""} onDone={onDone} />
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsShareOpen(true)}
        aria-label="Share notebook"
        title="Share notebook"
        className="shrink-0"
      >
        <BiShareAlt size={22} />
      </Button>

      <ShareDialog
        open={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        notebookId={notebookId}
      />
    </header>
  );
}

interface NotebookTitleProps {
  notebookId: string;
  name: string;
  onDone?: () => void;
}

function NotebookTitle({ notebookId, name, onDone }: NotebookTitleProps) {
  const [value, setValue] = useState(name);
  const updateDocument = useUpdateDocument({ id: notebookId });

  const save = () => {
    const nextName = value.trim() || FALLBACK_NAME;
    setValue(nextName);
    if (nextName !== name) updateDocument.mutate({ name: nextName });
  };

  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          // Blurring triggers the save; then hand focus to the notebook.
          e.currentTarget.blur();
          onDone?.();
        } else if (e.key === "Escape") {
          const input = e.currentTarget;
          setValue(name);
          // Let React apply the reverted value first, so the blur doesn't save the edit.
          requestAnimationFrame(() => input.blur());
        }
      }}
      placeholder={FALLBACK_NAME}
      aria-label="Notebook name"
      spellCheck={false}
      className="w-full truncate bg-transparent text-3xl font-extrabold leading-tight text-black outline-none placeholder:text-gray-400"
    />
  );
}
