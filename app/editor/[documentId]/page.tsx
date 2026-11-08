"use client";

import { getErrorStatus } from "@/app/_config/axios";
import { notFound } from "next/navigation";
import React, { use, useEffect, useRef, useState } from "react";
import { useGetDocumentById, useGetDocumentNodes } from "./_api";
import { NotebookHeader } from "./_components/notebook-header";
import { caretFromPoint } from "./_helpers/caretFromPoint";
import { scrollCursorIntoView } from "./_helpers/domEditorNode";
import { useBroadcastOperations } from "./_hooks/useBroadcastOperations";
import { useEditorWithOperations } from "./_hooks/useEditorWithOperations";
import { useLoadInitialNodes } from "./_hooks/useLoadInitialNodes";
import { useOperationsSocket } from "./_hooks/useOperationsSocket";
import { useCursorPresence } from "./_hooks/useCursorPresence";
import { usePresence } from "./_hooks/usePresence";
import { editorStore } from "./_stores/editorStore";

export default function Home({ params }: { params: Promise<{ documentId: string }> }) {
  const { documentId } = use(params);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: notebook, isLoading: isNotebookLoading, error: notebookError } = useGetDocumentById({ id: documentId })
  const { data: nodes, isLoading: isNodesLoading } = useGetDocumentNodes({ id: documentId })

  const [isFocused, setIsFocused] = useState(false);
  const [lineCount, setLineCount] = useState(25);

  const focus = () => {
    textareaRef.current?.focus({ preventScroll: true });
    setIsFocused(true);
  };

  const focusClosestToClick = (e: React.MouseEvent) => {
    const container = document.getElementById("editor-container");
    const caret = container && caretFromPoint(container, e.clientX, e.clientY);
    if (caret) editorStore.updateFocus(caret.orderKey, caret.index);
    focus();
  };

  const blur = () => {
    editorStore.updateFocus("", 0)
    setIsFocused(false)
  }

  const isLoading = isNotebookLoading || isNodesLoading

  useEffect(() => {
    if (!isLoading) textareaRef.current?.focus({ preventScroll: true })
  }, [isLoading])

  useLoadInitialNodes({
    nodes: nodes ?? [],
    editorStore,
    focus
  })

  const {
    socketRef,
    isConnected,
    personalBuffer
  } = useOperationsSocket({
    documentId,
    editorStore,
    focus
  });

  useCursorPresence({ socketRef, isConnected, editorStore })
  const people = usePresence({ socketRef, isConnected })

  const { broadcastOperations, saveStatus } = useBroadcastOperations({
    socketRef,
    personalBuffer,
    documentId
  })

  const { changeEditorContent } = useEditorWithOperations({
    editorStore: editorStore,
    personalBuffer: personalBuffer,
    broadcastOperations: broadcastOperations,
    focus: focus
  })

  useEffect(() => {
    const editor = document.getElementById("editor-container");
    if (!editor) return;

    const updateLines = () => {
      const height = editor.offsetHeight;
      const textLines = Math.ceil(height / 48);
      setLineCount((prev) => Math.max(prev, Math.max(25, textLines + 15)));
    };

    updateLines();

    const observer = new ResizeObserver(updateLines);
    observer.observe(editor);

    return () => observer.disconnect();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      changeEditorContent({
        action: "delete",
        value: "backspace"
      });
      scrollCursorIntoView();
    } else if (e.key === "Delete") {
      e.preventDefault();
      changeEditorContent({
        action: "delete",
        value: "delete"
      });
      scrollCursorIntoView();
    }
  };

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const value = e.currentTarget.value;
    if (!value) return;

    changeEditorContent({
      action: "add",
      value: value,
    });

    e.currentTarget.value = "";
    scrollCursorIntoView();
  };

  if (getErrorStatus(notebookError) === 404) notFound()

  return (
    <>
      <main className="flex w-full flex-col items-center px-4 sm:px-8 lg:px-12">
        <div className="fixed z-20 mb-6 w-full sm:mb-8 lg:w-[calc(60%-58px)] pt-4 bg-white">
          <NotebookHeader
            notebookId={documentId}
            name={notebook?.name}
            isLoading={isNotebookLoading}
            saveStatus={saveStatus}
            people={people}
            onDone={focus}
          />
        </div>

        <section className={`relative w-full lg:w-[60%] mt-34 ${isNotebookLoading || isNodesLoading && "animate-pulse"}`}>
          <div className="w-full -mt-2.5">
            {Array.from({ length: lineCount }).map((_, index) => (
              <div key={index} className="w-full border-b border-gray-400/50 h-12" />
            ))}
          </div>

          <div className="absolute top-0 w-full h-full">
            <div className="relative w-full h-full cursor-text" onClick={focusClosestToClick}>
              <div className="absolute top-0 left-0 w-full text-lg leading-12 px-2 sm:px-4">
                <p
                  id="editor-container"
                  className={`
                    w-full relative min-h-12
                    ${(isFocused && !isNodesLoading && !isNotebookLoading) && "empty:after:absolute empty:after:left-0 empty:after:bottom-4 empty:after:w-px empty:after:h-5 empty:after:bg-black empty:after:animate-[blink-cursor_1s_step-end_infinite]"}
                  `}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <textarea
        ref={textareaRef}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={blur}
        disabled={isLoading}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        aria-label="Notebook content"
        className="fixed top-0 left-0 w-0 h-0 opacity-0 overflow-hidden pointer-events-none text-base"
      />
    </>
  );
}