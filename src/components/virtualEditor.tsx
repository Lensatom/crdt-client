"use client"

import { useEffect, useRef, useSyncExternalStore } from "react";
import { virtualizationStore } from "../stores/virtualizationStore";
import { EditorNode } from "./editorNode";

interface IVirtualEditorProps {
  focus: () => void;
}

export function VirtualEditor({ focus }: IVirtualEditorProps) {
  const virtualContainerRef = useRef<HTMLDivElement>(null);
  const firstNodeRef = useRef<HTMLSpanElement>(null);

  const virtualOrderKeys = useSyncExternalStore(
    virtualizationStore.subscribe,
    virtualizationStore.getSnapshot
  );

  useEffect(() => {
    const container = document.getElementById("editor-container");
    if (!container || virtualOrderKeys.length === 0) return;

    const updatePosition = () => {
      const target = document.getElementById(`${virtualOrderKeys[0]}-0`);
      if (
        !target ||
        !container ||
        !virtualContainerRef.current ||
        !firstNodeRef.current
      ) return;

      const targetRect = target.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      const top = targetRect.top - containerRect.top;
      const left = targetRect.left - containerRect.left;

      virtualContainerRef.current.style.top = `${top - 24}px`;
      firstNodeRef.current.style.width = `${left - 24}px`;
    };

    updatePosition();

    window.addEventListener("resize", updatePosition);

    const observer = new MutationObserver(updatePosition);
    observer.observe(container, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });

    return () => {
      window.removeEventListener("resize", updatePosition);
      observer.disconnect();
    };
  }, [virtualOrderKeys]);

  return (
    <div
      ref={virtualContainerRef}
      className="absolute top-0 left-0 w-full p-6 overflow-visible pointer-events-none"
    >
      <span ref={firstNodeRef} className="inline-block"></span>
      {virtualOrderKeys.map((key) => (
        <span
          key={key}
          className="transition-all opacity-50"
        >
          <EditorNode
            orderKey={key}
            focus={focus}
          />
        </span>
      ))}
    </div>
  );
}
