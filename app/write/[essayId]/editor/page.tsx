"use client";

import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from 'socket.io-client';
import { scrollCursorIntoView } from "./helpers/domEditorNode";
import { useEditorWithOperations } from "./hooks/useEditorWithOperations";
import { editorStore } from "./stores/editorStore";

let socket: Socket;

export default function Home() {

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isFocused, setIsFocused] = useState(true);
  const [lineCount, setLineCount] = useState(25);

  const [size, setSize] = useState(800)

  const focus = () => {
    textareaRef.current?.focus({ preventScroll: true });
    setIsFocused(true);
  };
  const blur = () => {
    editorStore.updateFocus("", 0)
    setIsFocused(false)
  }

  // TODO: Current implementation is deprecated
  // const focusAtEnd = () => {
  //   const lastOrderKey = orderKeysInOrder[orderKeysInOrder.length - 1];
  //   const node = editorStore.nodeAtOrderKey(lastOrderKey);
  //   if (node) {
  //     editorStore.updateFocus(lastOrderKey, node.value.length);
  //   }
  //   focus();
  // }








  const [isConnected, setIsConnected] = useState(false);

  const [personalBuffer, setPersonalBuffer] = useState<string | null>(null)

  const broadcastOperation = (operations: {
    orderKey: string;
    start: number;
    end: number;
    value: string;
  }[]) => {
    const payload = {
      userBuffer: personalBuffer,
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
    socket = io('http://localhost:4000/operations');

    socket.on('connect', () => {
      setIsConnected(true);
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

    socket.on('operationCreated', (newOp) => {
      console.log("received", newOp)
      effectExternalChanges(newOp.operations)
    });

    return () => {
      socket.disconnect();
    };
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

  return (
    <>
      <main className="flex flex-col items-center">
        <section className="relative w-200">
          <div className="w-full">
            {Array.from({ length: lineCount }).map((_, index) => (
              <div key={index} className="w-full border-b border-gray-400/50 h-12" />
            ))}
          </div>
          <div className="absolute top-0 w-full h-full">
            <div
              className="relative w-full h-full"
              onClick={focus}
            >
              <div className="absolute top-0 left-0 w-full text-lg leading-12 mt-2.5 px-4">
                <p
                  id="editor-container"
                  className={`w-full relative min-h-12 ${isFocused
                    ? "empty:after:absolute empty:after:left-0 empty:after:bottom-4 empty:after:w-px empty:after:h-5 empty:after:bg-black empty:after:animate-[blink-cursor_1s_step-end_infinite]"
                    : ""
                    }`}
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
        className="fixed top-0 left-0 w-0 h-0 opacity-0 overflow-hidden pointer-events-none"
      />
    </>
  );
}