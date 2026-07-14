"use client";

import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from 'socket.io-client';
import { useEditorWithOperations } from "../hooks/useEditorWithOperations";
import { editorStore } from "../stores/editorStore";
import { USER_BUFFER_STORE_KEY } from "../constants";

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
    socket = io('http://localhost:9000/operations');

    socket.on('connect', () => {
      setIsConnected(true);
      const savedUserBuffer = sessionStorage.getItem(USER_BUFFER_STORE_KEY)
      if (savedUserBuffer) {
        setPersonalBuffer(savedUserBuffer)
      } else {
        socket.emit('getUserBuffer', {}, ({ userBuffer }: { userBuffer: string }) => {
          sessionStorage.setItem(USER_BUFFER_STORE_KEY, userBuffer)
          setPersonalBuffer(userBuffer)
        });
      }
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
        value: "backspace",
        userBuffer: personalBuffer
      });
    } else if (e.key === "Delete") {
      e.preventDefault();
      changeEditorContent({
        action: "delete",
        value: "delete",
        userBuffer: personalBuffer
      });
    }
  };

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const value = e.currentTarget.value;
    if (!value) return;

    changeEditorContent({
      action: "add",
      value: value,
      userBuffer: personalBuffer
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
        <div onClick={focus} style={{ width: `${size}px`, height: `${size * (2 ** 0.5)}px` }} className="relative border overflow-y-auto p-24">
          {isFocused && <span className="inline-block w-px h-[1.2em] bg-black animate-[blink-cursor_1s_step-end_infinite]" />}
          <div className="bg-white absolute top-24 left-24 right-24 text-[12] leading-8">
            <p id="editor-container" className="w-full relative" />
          </div>
        </div>
      </main>
    </div>
  );
}