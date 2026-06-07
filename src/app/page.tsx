"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { DocTree } from "../factory/docTree";
import { generateOrderKey } from "../helpers/orderKey";

export default function Home() {
  const [isReady, setIsReady] = useState(false);
  const [isFocused, setIsFocused] = useState(true);

  const [docSnapshot, setDocSnapshot] = useState<
    { orderKey: string; char: string }[]
  >([]);
  const [cursorPos, setCursorPos] = useState(0);

  const docTree = useMemo(() => new DocTree(), []);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    for (let node in docSnapshot) {
      docTree.insert(docSnapshot[node]);
    }
    setDocSnapshot(docTree.inOrder());
    setIsReady(true);
  }, []);

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const inputType = (e as any).nativeEvent.inputType;
    const char = e.currentTarget.value.slice(-1);

    if (inputType === "deleteContentBackward") {
      const orderKeyBefore =
        docTree.getValueAtPos(cursorPos - 1)?.orderKey ?? null;

      if (!orderKeyBefore) return;
      docTree.delete(orderKeyBefore);

      const updated = docTree.inOrder();
      setDocSnapshot(updated);

      setCursorPos((p) => p - 1);
      return;
    }

    if (!char) return;

    e.preventDefault();

    const orderKeyBefore =
      docTree.getValueAtPos(cursorPos - 1)?.orderKey ?? null;

    const orderKeyAfter = docTree.getValueAtPos(cursorPos)?.orderKey ?? null;

    const newOrderKey = generateOrderKey({
      leftOrderKey: orderKeyBefore,
      rightOrderKey: orderKeyAfter,
      pos: cursorPos,
      personalBuffer: "0001",
    });

    docTree.insert({
      orderKey: newOrderKey,
      char,
    });

    const updated = docTree.inOrder();
    setDocSnapshot(updated);

    setCursorPos((p) => p + 1);
  };

  const handleFocus = (position: number) => {
    setCursorPos(position);
    textareaRef.current?.focus();
  };

  console.log(docSnapshot);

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
        />
        <div>
          {[...docSnapshot, { orderKey: "__", char: "2" }].map(
            (node, index) => (
              <React.Fragment key={node.orderKey}>
                {cursorPos === index && isFocused && (
                  <span className="animate-pulse">|</span>
                )}
                <span
                  className={`${node.orderKey === "__" && "text-transparent"}`}
                  onClick={() => handleFocus(index)}
                >
                  {node.char === "\n" ? <br /> : node.char}
                </span>
              </React.Fragment>
            ),
          )}
        </div>
      </main>
    </div>
  );
}
