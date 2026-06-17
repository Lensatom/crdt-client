"use client";

import React, { useMemo, useRef, useState } from "react";
import { DocTree } from "../factory/docTree";
import { useEditorWithOperations } from "../hooks/useEditorWithOperations";

export default function Home() {
  const personalBuffer = "0001"

  const docTree = useMemo(() => new DocTree(), []);

  const { document, changeEditorContent } = useEditorWithOperations({
    docTree: docTree,
    initialDocument: [],
    personalBuffer: personalBuffer
  })

  const [isReady, setIsReady] = useState(true);
  const [isFocused, setIsFocused] = useState(true);
  const [cursorPos, setCursorPos] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const inputType = (e as any).nativeEvent.inputType;
    const value = e.currentTarget.value.slice(-1);

    if (!value) return;
    e.preventDefault();

    if (cursorPos === document.length) {
      changeEditorContent({
        action: "append",
        position: cursorPos,
        value: value,
        userBuffer: personalBuffer
      })
    }

    setCursorPos((p) => p + 1);
    return;
  };

  const handleFocus = (position: number) => {
    setCursorPos(position);
    textareaRef.current?.focus();
  };

  console.log(document);

  if (!isReady) return <div>Loading...</div>;

  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans">
      <main className="flex flex-1 w-screen h-screen flex-col items-center justify-center">
        <textarea
          ref={textareaRef}
          onInput={handleInput}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoFocus
          className="h-0 opacity-0 overflow-hidden absolute"
        />
        <div
          onClick={() => handleFocus(document.length)}
          className="w-200 h-200 border p-6"
        >
          {[...document, { key: "__", value: "2" }].map(
            (node, index) => (
              <React.Fragment key={`${node.key}`}>
                {cursorPos === index && isFocused && (
                  <span className="animate-pulse">|</span>
                )}
                <span
                  className={`${node.key === "__" && "text-transparent"}`}
                  onClick={() => handleFocus(index)}
                >
                  {node.value === "\n" ? <br /> : node.value}
                </span>
              </React.Fragment>
            ),
          )}
        </div>
      </main>
    </div>
  );
}
