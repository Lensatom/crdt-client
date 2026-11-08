"use client";

import { useEffect, useRef, useState } from "react";
import { BiArrowBack, BiBug, BiShareAlt } from "react-icons/bi";
import { TbCloudCheck, TbRefresh } from "react-icons/tb";
import { Button } from "@/app/_components/ui/button";
import { useUpdateDocument } from "../_api";
import type { SaveStatus } from "../_hooks/useBroadcastOperations";
import { BugReportDialog } from "./bug-report-dialog";
import { PeopleAvatars } from "./people-avatars";
import { ShareDialog } from "./share-dialog";
import type { PresencePerson } from "../_hooks/usePresence";

const FALLBACK_NAME = "Untitled";
// How long to wait after the last keystroke before saving the name.
const SAVE_DELAY_MS = 500;

interface NotebookHeaderProps {
  notebookId: string;
  name?: string;
  isLoading?: boolean;
  saveStatus?: SaveStatus;
  people?: PresencePerson[];
  // Called when the user presses Enter in the title, to jump into the notebook.
  onDone?: () => void;
}

export function NotebookHeader({ notebookId, name, isLoading, saveStatus = "saved", people = [], onDone }: NotebookHeaderProps) {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isBugReportOpen, setIsBugReportOpen] = useState(false);

  return (
    <header className="flex flex-col gap-1 sm:gap-2 border-b border-gray-400/50 bg-white">
      <div className="flex justify-between items-center px-2">
        <SaveStatusIcon status={saveStatus} />
        <PeopleAvatars people={people} />
      </div>
      <div className="w-full flex items-center gap-1 sm:gap-2 mt-0.5">
        <Button
          href="/editor"
          variant="ghost"
          size="icon"
          aria-label="Back to notebooks"
          title="Back to notebooks"
          className="shrink-0"
        >
          <BiArrowBack size={22} />
        </Button>

        <div className="flex min-w-0 flex-1 items-center gap-2 pr-1 sm:pr-4">
          {isLoading ? (
            <div className="h-8 w-1/2 animate-pulse bg-gray-100 sm:h-10" />
          ) : (
            <>
              <NotebookTitle key={notebookId} notebookId={notebookId} name={name ?? ""} onDone={onDone} />
            </>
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
          <BiShareAlt size={22} className="p-px" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsBugReportOpen(true)}
          aria-label="Report a bug"
          title="Report a bug"
          className="shrink-0 mr-1"
        >
          <BiBug size={22} />
        </Button>

        <ShareDialog
          open={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          notebookId={notebookId}
        />

        <BugReportDialog
          open={isBugReportOpen}
          onClose={() => setIsBugReportOpen(false)}
          notebookId={notebookId}
        />
      </div>
    </header>
  );
}

function SaveStatusIcon({ status }: { status: SaveStatus }) {
  const label = status === "saving" ? "Saving..." : "All changes saved";
  return (
    <span
      role="status"
      aria-label={label}
      title={label}
      className="flex shrink-0 items-center gap-1.5 text-black"
    >
      {status === "saving" ? (
        <>
          <TbRefresh size={20} className="animate-spin" />
          <span className="whitespace-nowrap text-sm text-gray-600">Saving...</span>
        </>
      ) : (
        <TbCloudCheck size={22} />
      )}
    </span>
  );
}

interface NotebookTitleProps {
  notebookId: string;
  name: string;
  onDone?: () => void;
}

function NotebookTitle({ notebookId, name, onDone }: NotebookTitleProps) {
  const [value, setValue] = useState(name);
  const { mutate: updateName } = useUpdateDocument({ id: notebookId });

  const lastSavedName = useRef(name);
  // Name when the user started editing, so Escape can undo the whole edit.
  const nameBeforeEdit = useRef(name);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pendingName = useRef<string | null>(null);

  const saveNow = (rawName: string) => {
    clearTimeout(saveTimer.current);
    pendingName.current = null;
    const nextName = rawName.trim();
    // Skip empty names while typing; blur fills in the fallback instead.
    if (!nextName || nextName === lastSavedName.current) return;
    lastSavedName.current = nextName;
    updateName({ name: nextName });
  };

  const scheduleSave = (rawName: string) => {
    clearTimeout(saveTimer.current);
    pendingName.current = rawName;
    saveTimer.current = setTimeout(() => saveNow(rawName), SAVE_DELAY_MS);
  };

  // Save any unsaved change if the user leaves the page mid-typing.
  useEffect(() => {
    return () => {
      clearTimeout(saveTimer.current);
      const pending = pendingName.current?.trim();
      if (pending && pending !== lastSavedName.current) updateName({ name: pending });
    };
  }, [updateName]);

  const handleBlur = () => {
    const nextName = value.trim() || FALLBACK_NAME;
    setValue(nextName);
    saveNow(nextName);
  };

  const textClass = "text-2xl font-extrabold leading-tight sm:text-3xl";

  // The input is only as wide as its text, so the save icon sits right after the title.
  // The hidden copy of the text sets the width; the input sits on top of it.
  return (
    <div className="relative min-w-0 max-w-full">
      <span aria-hidden className={`invisible block overflow-hidden whitespace-pre pr-1 ${textClass}`}>
        {value || FALLBACK_NAME}
      </span>
      <input
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          scheduleSave(e.target.value);
        }}
        onFocus={() => {
          nameBeforeEdit.current = lastSavedName.current;
        }}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            // Blurring saves right away; then hand focus to the notebook.
            e.currentTarget.blur();
            onDone?.();
          } else if (e.key === "Escape") {
            const input = e.currentTarget;
            const original = nameBeforeEdit.current;
            setValue(original);
            saveNow(original);
            // Let React apply the reverted value before blurring.
            requestAnimationFrame(() => input.blur());
          }
        }}
        placeholder={FALLBACK_NAME}
        aria-label="Notebook name"
        spellCheck={false}
        className={`absolute inset-0 w-full truncate bg-transparent text-black outline-none placeholder:text-gray-400 ${textClass}`}
      />
    </div>
  );
}
