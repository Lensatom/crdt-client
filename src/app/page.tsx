"use client";

import React, { useRef } from "react";
import { useEditorWithOperations } from "../hooks/useEditorWithOperations";
import { editorStore } from "../stores/editorStore";

export default function Home() {

  const personalBuffer = "0001"

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const focus = () => {
    textareaRef.current?.focus();
  };

  const blur = () => {
    editorStore.updateFocus("", 0);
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
      const deletedInfo = changeEditorContent({
        action: "delete",
        index: 0,
        userBuffer: personalBuffer
      });
      console.log("deletedInfo", deletedInfo);
      e.currentTarget.value = "";
    } else if (e.key === "Delete") {
      e.preventDefault();
      const deletedInfo = changeEditorContent({
        action: "delete",
        index: 1,
        userBuffer: personalBuffer
      });
      console.log("deletedInfo", deletedInfo);
      e.currentTarget.value = "";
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
        <div className="relative w-200 h-200 border overflow-y-auto">
          <span className="inline-block w-px m-6 h-[1.2em] bg-black animate-[blink-cursor_1s_step-end_infinite]" />
          <div className="bg-white absolute top-6 left-6">
            <div id="editor-container" className="w-full relative" />
          </div>
        </div>
      </main>
    </div>
  );
}