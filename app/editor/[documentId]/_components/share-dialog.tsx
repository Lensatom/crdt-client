"use client";

import { useEffect, useRef, useState } from "react";
import { BiCheck, BiCopy } from "react-icons/bi";
import { Button } from "@/app/_components/ui/button";
import { Dialog } from "@/app/_components/ui/dialog";

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  notebookId: string;
}

type CopyState = "idle" | "copied" | "failed";

export function ShareDialog({ open, onClose, notebookId }: ShareDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [copyState, setCopyState] = useState<CopyState>("idle");

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  // Only read when the dialog is open, so it never runs during server rendering.
  const shareLink = open ? `${window.location.origin}/editor/${notebookId}` : "";

  const handleCopy = async () => {
    clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopyState("copied");
      resetTimer.current = setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      // Clipboard access can be blocked; select the link so it can be copied by hand.
      inputRef.current?.select();
      setCopyState("failed");
    }
  };

  const handleClose = () => {
    clearTimeout(resetTimer.current);
    setCopyState("idle");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Share notebook"
      description="Anyone with this link can open the notebook and write in it with you."
    >
      <label htmlFor="share-link" className="text-sm font-semibold">
        Public link
      </label>
      <div className="mt-2 flex">
        <input
          id="share-link"
          ref={inputRef}
          readOnly
          value={shareLink}
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 border border-r-0 border-black px-3 py-2 text-base outline-none sm:text-sm"
        />
        <Button size="sm" onClick={handleCopy} className="shrink-0">
          {copyState === "copied" ? (
            <><BiCheck size={18} className="mr-1.5" /> Copied</>
          ) : (
            <><BiCopy size={16} className="mr-1.5" /> Copy</>
          )}
        </Button>
      </div>
      <p className="mt-2 min-h-5 text-sm text-gray-600" aria-live="polite">
        {copyState === "copied" && "Link copied to your clipboard."}
        {copyState === "failed" && "Couldn't copy automatically. The link is selected, so press Ctrl+C (or ⌘C) to copy it."}
      </p>
    </Dialog>
  );
}
