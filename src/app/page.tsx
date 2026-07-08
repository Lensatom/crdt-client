"use client";

import React, { useRef, useState } from "react";
import { useEditorWithOperations } from "../hooks/useEditorWithOperations";
import { editorStore } from "../stores/editorStore";

export default function Home() {

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isFocused, setIsFocused] = useState(true);

  const [size, setSize] = useState(800)

  const personalBuffer = "0001"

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

  const { changeEditorContent } = useEditorWithOperations({
    editorStore: editorStore,
    personalBuffer: personalBuffer,
    focus: focus
  })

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

    for (let i = 0; i < value.length; i++) {
      const char = value[i];
      changeEditorContent({
        action: "add",
        value: char,
        userBuffer: personalBuffer
      });
    }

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