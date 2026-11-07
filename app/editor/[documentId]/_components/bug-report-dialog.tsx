"use client";

import { useState } from "react";
import { Button } from "@/app/_components/ui/button";
import { Dialog } from "@/app/_components/ui/dialog";
import { useReportBug } from "../_api";

interface BugReportDialogProps {
  open: boolean;
  onClose: () => void;
  notebookId: string;
}

export function BugReportDialog({ open, onClose, notebookId }: BugReportDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Report a bug"
      description="Tell us what went wrong. Add your email if you'd like us to follow up."
    >
      {/* Dialog only renders its content while open, so the form starts fresh each time. */}
      <BugReportForm notebookId={notebookId} onClose={onClose} />
    </Dialog>
  );
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function BugReportForm({ notebookId, onClose }: { notebookId: string; onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [whatHappened, setWhatHappened] = useState("");
  const [emailError, setEmailError] = useState("");
  const { mutate: reportBug, isPending, isSuccess, isError } = useReportBug();

  if (isSuccess) {
    return (
      <div>
        <p className="text-sm text-gray-700" aria-live="polite">
          Thanks! Your report was sent.
        </p>
        <div className="mt-6 flex justify-end">
          <Button size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedWhatHappened = whatHappened.trim();
    if (!trimmedWhatHappened) return;

    if (trimmedEmail && !EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError("Enter a valid email, or leave it empty.");
      return;
    }
    setEmailError("");

    reportBug({
      documentId: notebookId,
      whatHappened: trimmedWhatHappened,
      email: trimmedEmail || undefined,
      pageUrl: window.location.href,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="bug-email" className="text-sm font-semibold">
        Email <span className="font-normal text-gray-500">(optional)</span>
      </label>
      <input
        id="bug-email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (emailError) setEmailError("");
        }}
        placeholder="you@example.com"
        aria-invalid={!!emailError}
        aria-describedby={emailError ? "bug-email-error" : undefined}
        className="mt-2 w-full border border-black px-3 py-2 text-base outline-none sm:text-sm"
      />
      {emailError && (
        <p id="bug-email-error" className="mt-1 text-sm text-red-600">
          {emailError}
        </p>
      )}

      <label htmlFor="bug-what-happened" className="mt-4 block text-sm font-semibold">
        What happened?
      </label>
      <textarea
        id="bug-what-happened"
        required
        autoFocus
        rows={5}
        value={whatHappened}
        onChange={(e) => setWhatHappened(e.target.value)}
        placeholder="Describe the bug and what you were doing when it happened."
        className="mt-2 w-full resize-y border border-black px-3 py-2 text-base outline-none sm:text-sm"
      />

      <p className="mt-2 min-h-5 text-sm text-red-600" aria-live="polite">
        {isError && "Couldn't send your report. Please try again."}
      </p>

      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isPending || !whatHappened.trim()}>
          {isPending ? "Sending..." : "Send report"}
        </Button>
      </div>
    </form>
  );
}
