"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DocTree } from "../factory/documentTree";
import { generateOrderKey } from "../helpers/generateOrderKey";

export default function Home() {
  const [isReady, setIsReady] = useState(false);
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

  const handleBeforeInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const input = e as unknown as InputEvent;
    const char = input.data;

    if (!char) return;

    e.preventDefault();

    const orderKeyBefore = docTree.getValueAtPos(cursorPos - 1)?.orderKey ?? "";

    const orderKeyAfter = docTree.getValueAtPos(cursorPos)?.orderKey ?? "";

    const newOrderKey = generateOrderKey(orderKeyBefore, orderKeyAfter);

    console.log("valueBefore", docTree.getValueAtPos(cursorPos - 1));
    console.log("valueAfter", docTree.getValueAtPos(cursorPos));
    console.log("newOrderKey", newOrderKey);
    console.log("EMPTY_LINE");

    docTree.insert({
      orderKey: newOrderKey,
      char,
    });

    const updated = docTree.inOrder();
    setDocSnapshot(updated);

    console.log("updated", updated);

    setCursorPos((p) => p + 1);
  };

  const handleFocus = (position: number) => {
    setCursorPos(position);
    textareaRef.current?.focus();
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans">
      <main className="flex flex-1 w-screen h-screen flex-col items-center justify-center">
        <textarea ref={textareaRef} onBeforeInput={handleBeforeInput} />
        <div>
          {docSnapshot.map((node, index) => (
            <span key={node.orderKey} onClick={() => handleFocus(index)}>
              {cursorPos === index && "|"}
              {node.char}
            </span>
          ))}
          {cursorPos === docSnapshot.length && "|"}
        </div>
      </main>
    </div>
  );
}
