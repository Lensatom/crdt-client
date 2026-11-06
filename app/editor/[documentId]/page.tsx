"use client";

import React, { use, useEffect, useRef, useState } from "react";
import { io, Socket } from 'socket.io-client';
import { notFound } from "next/navigation";
import { API_URL, getErrorStatus } from "@/app/_config/axios";
import { toast } from "@/app/_components/ui/toast";
import { useGetDocumentById, useGetDocumentNodes } from "./_api";
import { NotebookHeader } from "./_components/notebook-header";
import { createDomEditorNode, scrollCursorIntoView } from "./_helpers/domEditorNode";
import { IDeleteOperation, IInsertBetweenOperation, IInsertOperation, useEditorWithOperations } from "./_hooks/useEditorWithOperations";
import { editorStore } from "./_stores/editorStore";

let socket: Socket;

export default function Home({ params }: { params: Promise<{ documentId: string }> }) {
  const { documentId } = use(params);

  const { data: notebook, isLoading: isNotebookLoading, error: notebookError } = useGetDocumentById({ id: documentId })
  const { data: nodes, isLoading: isNodesLoading } = useGetDocumentNodes({ id: documentId })

  useEffect(() => {
    if (!nodes) return

    const editorContainer = document.getElementById("editor-container")
    if (editorContainer) editorContainer.innerHTML = ""
    editorStore.clear()

    for (let index = 0; index < nodes.length; index++) {
      if (!nodes[index].content) continue

      editorStore.insert(nodes[index].orderKey, nodes[index].content);
      const newNodeEl = createDomEditorNode(nodes[index].orderKey, focus)
      if (index > 0 && nodes[index - 1].content) {
        const prevNodeEl = document.getElementById(nodes[index - 1].orderKey)
        prevNodeEl?.after(newNodeEl)
      } else {
        document.getElementById("editor-container")?.appendChild(newNodeEl)
      }
    }
  }, [nodes])

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isFocused, setIsFocused] = useState(true);
  const [lineCount, setLineCount] = useState(25);

  const focus = () => {
    textareaRef.current?.focus({ preventScroll: true });
    setIsFocused(true);
  };
  const blur = () => {
    editorStore.updateFocus("", 0)
    setIsFocused(false)
  }

  const [isConnected, setIsConnected] = useState(false);

  const [personalBuffer, setPersonalBuffer] = useState<string>("0000")

  const broadcastOperation = (operations: (
    IInsertOperation |
    IInsertBetweenOperation |
    IDeleteOperation
  )[]) => {
    const payload = {
      userBuffer: personalBuffer,
      documentId: documentId,
      operations
    }
    console.log("sent", { payload })
    socket.emit('createOperation', payload);
  };

  const { changeEditorContent, effectExternalChanges } = useEditorWithOperations({
    editorStore: editorStore,
    personalBuffer: personalBuffer,
    broadcastOperation: broadcastOperation,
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

  useEffect(() => {
    socket = io(`${API_URL}/operations`, {
      auth: { documentId }
    });

    socket.on('connect', () => {
      setIsConnected(true);
      toast.dismiss("socket-connection");
      socket.emit(
        'getUserBuffer',
        {},
        ({ userBuffer }: { userBuffer: string }) => {
          setPersonalBuffer(userBuffer)
        });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    // socket.io keeps retrying, so reuse one toast id instead of stacking them.
    socket.on('connect_error', () => {
      toast.error("Lost connection to the server. Your changes may not sync until it reconnects.", {
        id: "socket-connection",
        duration: 10000,
      });
    });

    socket.on('operationCreated', (newOp) => {
      console.log("received", newOp)
      effectExternalChanges(newOp.operations)
    });

    return () => {
      socket.disconnect();
    };
  }, [documentId]);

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
      <main className="flex w-full flex-col items-center px-12 py-20">
        <div className="mb-8 w-[60%]">
          <NotebookHeader
            notebookId={documentId}
            name={notebook?.name}
            isLoading={isNotebookLoading}
            onDone={focus}
          />
        </div>

        <section className={`relative w-[60%] ${isNotebookLoading || isNodesLoading && "animate-pulse"}`}>
          <div className="w-full -mt-2.5">
            {Array.from({ length: lineCount }).map((_, index) => (
              <div key={index} className="w-full border-b border-gray-400/50 h-12" />
            ))}
          </div>

          <div className="absolute top-0 w-full h-full">
            <div className="relative w-full h-full" onClick={focus}>
              <div className="absolute top-0 left-0 w-full text-lg leading-12 px-4">
                <p
                  id="editor-container"
                  className={`
                    w-full relative min-h-12
                    ${isFocused && !isNodesLoading && !isNotebookLoading && "empty:after:absolute empty:after:left-0 empty:after:bottom-4 empty:after:w-px empty:after:h-5 empty:after:bg-black empty:after:animate-[blink-cursor_1s_step-end_infinite]"}
                  `}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <textarea
        ref={textareaRef}
        autoFocus
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onBlur={blur}
        disabled={isNotebookLoading || isNodesLoading}
        className="fixed top-0 left-0 w-0 h-0 opacity-0 overflow-hidden pointer-events-none"
      />
    </>
  );
}