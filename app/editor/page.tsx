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

  const givenString = "In Greek and Roman mythology, Odysseus, also known by the Latin variant Ulysses, is a legendary Greek king of Ithaca and the hero of Homer's epic poem, the Odyssey. Odysseus also plays a key role in Homer's Iliad and other works in that same epic cycle."
  const [givenWordsObject, setGivenWordsObject] = useState<{ [key: string]: number }>({});
  const [writtenString, setWrittenString] = useState<string | null>(null);
  const [detectedWords, setDetectedWords] = useState<{ word: string, index: number }[]>([]);

  useEffect(() => {
    const wordsObject: { [key: string]: number } = {}
    givenString.split(" ").forEach((word) => {
      wordsObject[word] = (wordsObject[word] || 0) + 1
    })
    console.log(wordsObject)
    setGivenWordsObject(wordsObject)
  }, [givenString])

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

  useEffect(() => {
    let newGivenObject = givenWordsObject
    let newDetectedWords: { word: string, index: number }[] = []

    writtenString?.split(" ").forEach((word, index) => {
      if (givenWordsObject[word.trim()] && givenWordsObject[word.trim()] > 0) {
        newDetectedWords.push({ word: word.trim(), index })
        newGivenObject = { ...newGivenObject, [word]: newGivenObject[word] - 1 }
      }
    })

    console.log(newDetectedWords)
    console.log("wordObject", newGivenObject)
    setDetectedWords(newDetectedWords)
    // setGivenWordsObject(newGivenObject)
  }, [writtenString])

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

    const editor = document.getElementById("editor-container");
    setWrittenString(editor?.textContent ?? null)

    e.currentTarget.value = "";
    scrollCursorIntoView();
  };

  return (
    <>
      <main className="flex px-12">
        <section className="w-1/2 border-b border-gray-200 pb-6 px-4">
          <p className="w-full">
            {givenString.split(" ").map((word, index) => (
              <span
                key={index}
                className={`${detectedWords.find((det) => det.word === word && det.index === index) ? "text-green-500" : detectedWords.find((det) => det.word === word && det.index !== index) ? "text-orange-500" : "text-gray-500"}`}
              >
                {word}{" "}
              </span>
            ))}
          </p>
        </section>

        <section className="relative w-1/2">
          <div className="w-full -mt-2.5">
            {Array.from({ length: lineCount }).map((_, index) => (
              <div key={index} className="w-full border-b border-gray-400/50 h-12" />
            ))}
          </div>
          <div className="absolute top-0 w-full h-full">
            <div
              className="relative w-full h-full"
              onClick={focus}
            >
              <div className="absolute top-0 left-0 w-full text-lg leading-12 px-4">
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