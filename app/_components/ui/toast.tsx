"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { BiErrorCircle, BiX } from "react-icons/bi";

type ToastVariant = "error" | "default";

interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastOptions {
  // Toasts with the same id replace each other instead of stacking.
  id?: string;
  variant?: ToastVariant;
  duration?: number;
}

const DEFAULT_DURATION = 5000;
const MAX_TOASTS = 3;

let toasts: Toast[] = [];
const listeners = new Set<() => void>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function emit() {
  for (const listener of listeners) listener();
}

function dismiss(id: string) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

function show(message: string, { id, variant = "default", duration = DEFAULT_DURATION }: ToastOptions = {}) {
  const toastId = id ?? crypto.randomUUID();
  clearTimeout(timers.get(toastId));

  toasts = [...toasts.filter((t) => t.id !== toastId), { id: toastId, message, variant }].slice(-MAX_TOASTS);
  timers.set(toastId, setTimeout(() => dismiss(toastId), duration));
  emit();
  return toastId;
}

export const toast = Object.assign(show, {
  error: (message: string, options?: Omit<ToastOptions, "variant">) =>
    show(message, { ...options, variant: "error" }),
  dismiss,
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => toasts;
// Must return the same array every call, or React treats it as a change and loops.
const EMPTY_TOASTS: Toast[] = [];
const getServerSnapshot = () => EMPTY_TOASTS;

export function Toaster() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const containerRef = useRef<HTMLDivElement>(null);

  // Show the container as a popover so toasts sit above open modal dialogs.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof container.showPopover !== "function") return;
    if (container.matches(":popover-open")) container.hidePopover();
    if (items.length) container.showPopover();
  }, [items]);

  return (
    <div
      ref={containerRef}
      popover="manual"
      aria-live="polite"
      className="fixed inset-auto bottom-4 right-4 m-0 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 overflow-visible border-0 bg-transparent p-0"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role={item.variant === "error" ? "alert" : "status"}
          className="flex items-start gap-3 border border-black bg-white px-4 py-3 text-sm text-black shadow-[4px_4px_0_0_#000]"
        >
          {item.variant === "error" && <BiErrorCircle size={18} className="mt-0.5 shrink-0 text-red-600" />}
          <p className="flex-1">{item.message}</p>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label="Dismiss"
            className="-mr-1 shrink-0 cursor-pointer p-0.5 hover:bg-black hover:text-white"
          >
            <BiX size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}
