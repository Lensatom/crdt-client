"use client";

import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from 'socket.io-client';
import { useEditorWithOperations } from "../hooks/useEditorWithOperations";
import { editorStore } from "../stores/editorStore";

let socket: Socket;

export default function Home() {

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isFocused, setIsFocused] = useState(true);

  const [size, setSize] = useState(800)

  const focus = () => {
    textareaRef.current?.focus()
    setIsFocused(true)
  }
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
    console.log("broadcast Operation", { payload })
    socket.emit('createOperation', payload);
  };


  const { changeEditorContent, effectExternalChanges } = useEditorWithOperations({
    editorStore: editorStore,
    personalBuffer: personalBuffer,
    broadcastOperation: broadcastOperation,
    focus: focus
  })

  useEffect(() => {
    socket = io('https://lake-payment-troubleshooting-furnished.trycloudflare.com/operations');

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
      console.log("newOp", newOp)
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
    } else if (e.key === "Delete") {
      e.preventDefault();
      changeEditorContent({
        action: "delete",
        value: "delete"
      });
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
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans">
      <main className="flex flex-1 w-screen h-screen flex-col items-center justify-center">
        <textarea
          ref={textareaRef}
          autoFocus
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onBlur={blur}
          className="h-0 opacity-0 overflow-hidden absolute"
        />
        <div
          onClick={focus}
          // style={{ width: `${size}px`, height: `${size * (2 ** 0.5)}px` }}
          className="relative border overflow-y-auto p-4 lg:p-24 w-full max-w-200 h-screen max-h-200"
        >
          {isFocused && <span className="inline-block w-px h-[1.2em] bg-black animate-[blink-cursor_1s_step-end_infinite]" />}
          <div className="bg-white absolute top-4 left-4 right-4 lg:top-24 lg:left-24 lg:right-24 text-[12] leading-8">
            <p id="editor-container" className="w-full relative" />
          </div>
        </div>
      </main>
    </div>
  );
}