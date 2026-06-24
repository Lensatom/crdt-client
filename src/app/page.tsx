"use client";

import React, { useRef } from "react";
import { EditorNode } from "../components/editorNode";
import { useEditorWithOperations } from "../hooks/useEditorWithOperations";
import { editorStore } from "../stores/editorStore";

export default function Home() {

  const personalBuffer = "0001"

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { orderKeysInOrder, changeEditorContent } = useEditorWithOperations({
    editorStore: editorStore,
    personalBuffer: personalBuffer
  })

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const inputType = (e as any).nativeEvent.inputType;
    const value = e.currentTarget.value.slice(-1);

    if (!value) return;
    e.preventDefault();

    changeEditorContent({
      action: "add",
      value: value,
      userBuffer: personalBuffer
    })

    return;
  };

  const focus = () => {
    textareaRef.current?.focus();
  };

  const focusAtEnd = () => {
    const lastOrderKey = orderKeysInOrder[orderKeysInOrder.length - 1];
    const node = editorStore.nodeAtOrderKey(lastOrderKey);
    if (node) {
      editorStore.updateFocus(lastOrderKey, node.value.length);
    }
    focus();
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans">
      <main className="flex flex-1 w-screen h-screen flex-col items-center justify-center">
        <textarea
          ref={textareaRef}
          onInput={handleInput}
          autoFocus
          className="h-0 opacity-0 overflow-hidden absolute"
        />
        <div
          onClick={focusAtEnd}
          className="w-200 h-200 border p-6"
        >
          {orderKeysInOrder.map((key) => (
            <EditorNode
              key={key}
              orderKey={key}
              focus={focus}
              isLastNode={key === orderKeysInOrder[orderKeysInOrder.length - 1]}
            />
          ))}
          {!orderKeysInOrder && <span className="absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]" />}
        </div>
      </main>
    </div>
  );
}