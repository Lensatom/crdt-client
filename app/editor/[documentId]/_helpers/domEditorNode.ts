import { editorStore, NodeCursor } from "../_stores/editorStore";

export interface HTMLDomEditorNodeElement extends HTMLSpanElement {
  destroy: () => void;
}

export function scrollCursorIntoView() {
  requestAnimationFrame(() => {
    const cursor = document.getElementById("active-cursor");
    if (!cursor) return;

    const rect = cursor.getBoundingClientRect();
    // visualViewport shrinks when a mobile keyboard opens; innerHeight doesn't.
    const viewport = window.visualViewport;
    const viewportTop = viewport?.offsetTop ?? 0;
    const viewportHeight = viewportTop + (viewport?.height ?? window.innerHeight);
    const bottomMargin = Math.min(160, viewportHeight * 0.25);
    const topMargin = viewportTop + Math.min(120, viewportHeight * 0.2);

    if (rect.bottom > viewportHeight - bottomMargin) {
      const scrollNeeded = rect.bottom - (viewportHeight - bottomMargin);
      window.scrollBy({ top: scrollNeeded, behavior: "smooth" });
    } else if (rect.top < topMargin) {
      const scrollNeeded = rect.top - topMargin;
      window.scrollBy({ top: scrollNeeded, behavior: "smooth" });
    }
  });
}

// One caret element. Several can sit in the same character span, since each is absolutely positioned.
// `side` is which edge of that character the caret is on.
function createCaret(cursor: NodeCursor, side: "left" | "right"): HTMLSpanElement {
  const caret = document.createElement("span");
  const edge = side === "left" ? "left-0" : "right-0";

  if (cursor.isLocal) {
    // Only this user's caret gets the id, so scrollCursorIntoView follows it and not someone else's.
    caret.id = "active-cursor";
    caret.className = `absolute ${edge} bottom-[16px] w-px h-5 bg-black animate-[blink-cursor_1s_step-end_infinite]`;
    return caret;
  }

  // pointer-events-none so it doesn't block clicks on the text around it.
  caret.className = `pointer-events-none absolute ${edge} bottom-[12px] z-10 w-0.5 h-6`;
  // Inline style, since Tailwind can't generate classes for colors that are only known at runtime.
  caret.style.backgroundColor = cursor.color ?? "#2563eb";
  return caret;
}

const WORD_CLASS = "inline-flex flex-wrap max-w-full align-top";

export function createDomEditorNode(
  orderKey: string,
  focus: () => void
): HTMLDomEditorNodeElement {
  const element = document.createElement("span") as HTMLDomEditorNodeElement;
  element.id = orderKey;
  let unsubscribe: (() => void) | null = null;

  const getRandomColor = (key: string) => {
    const colors = [
      "bg-red-500/30",
      "bg-blue-500/30",
      "bg-green-500/30",
      "bg-yellow-500/30",
      "bg-purple-500/30",
      "bg-pink-500/30",
      "bg-orange-500/30",
      "bg-indigo-500/30",
      "bg-teal-500/30",
      "bg-cyan-500/30",
      "bg-lime-500/30",
      "bg-violet-500/30",
    ];
    const hash = key.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const updateFocus = (key: string, index: number) => {
    focus();
    editorStore.updateFocus(key, index);
  };

  // Makes `target` a click zone that puts the caret at `index`. The data attributes let
  // caretFromPoint find the nearest zone when someone clicks blank space in the notebook.
  const makeCaretTarget = (target: HTMLElement, index: number) => {
    target.dataset.caretKey = orderKey;
    target.dataset.caretIndex = String(index);
    target.addEventListener("click", (e) => {
      e.stopPropagation();
      updateFocus(orderKey, index);
    });
  };

  const render = () => {
    const dataString = editorStore.getSnapshot([orderKey]);
    const data = JSON.parse(dataString);
    const node = data[orderKey];
    if (!node) {
      element.remove();
      element.destroy?.();
      return;
    }

    element.innerHTML = "";
    // element.title = orderKey

    const focusedNodeOrderKey = node.focusedNodeOrderKey;

    // All carets in this node (this user's and other people's), grouped by index.
    const cursorsAt = new Map<number, NodeCursor[]>();
    for (const cursor of node.cursors as NodeCursor[]) {
      cursorsAt.set(cursor.index, [...(cursorsAt.get(cursor.index) ?? []), cursor]);
    }
    const appendCarets = (parent: HTMLElement, index: number, side: "left" | "right") => {
      for (const cursor of cursorsAt.get(index) ?? []) parent.appendChild(createCaret(cursor, side));
    };

    const keySpan = document.createElement("span");
    // keySpan.className = getRandomColor(orderKey);

    if (node.value.length === 0) {
      const charSpan = document.createElement("span");
      charSpan.className = "relative inline-block w-1.5 h-12 align-top cursor-text";
      makeCaretTarget(charSpan, 0);

      appendCarets(charSpan, 0, "left");
      keySpan.appendChild(charSpan);
    } else {
      let currentWordSpan: HTMLSpanElement | null = null;
      let inTrailingSpaces = false;

      node.value.split("").forEach((char: string, index: number) => {
        // Carets after the last character have no character of their own, so they sit on its right edge.
        const isLastChar = index === node.value.length - 1;

        if (char === "\n") {
          currentWordSpan = null;
          inTrailingSpaces = false;

          const newlineWrapper = document.createElement("span");
          newlineWrapper.id = `${orderKey}-${index}`;
          newlineWrapper.className = "inline";

          if (cursorsAt.has(index)) {
            const caretWrapper = document.createElement("span");
            caretWrapper.className = "relative inline-block w-0 h-12 align-top";
            appendCarets(caretWrapper, index, "left");
            newlineWrapper.appendChild(caretWrapper);
          }

          const clickLeftWrapper = document.createElement("span");
          clickLeftWrapper.className = "relative inline-block w-0 h-12 align-top";
          const clickLeft = document.createElement("span");
          clickLeft.className = "absolute right-0 top-0 w-3 h-full cursor-text";
          makeCaretTarget(clickLeft, index);
          clickLeftWrapper.appendChild(clickLeft);
          newlineWrapper.appendChild(clickLeftWrapper);

          const br = document.createElement("br");
          newlineWrapper.appendChild(br);

          if (isLastChar && cursorsAt.has(index + 1)) {
            const caretWrapper = document.createElement("span");
            caretWrapper.className = "relative inline-block w-0 h-12 align-top";
            appendCarets(caretWrapper, index + 1, "left");
            newlineWrapper.appendChild(caretWrapper);
          }

          const clickRightWrapper = document.createElement("span");
          clickRightWrapper.className = "relative inline-block w-0 h-12 align-top";
          const clickRight = document.createElement("span");
          clickRight.className = "absolute left-0 top-0 w-3 h-full cursor-text";
          makeCaretTarget(clickRight, index + 1);
          clickRightWrapper.appendChild(clickRight);
          newlineWrapper.appendChild(clickRightWrapper);

          keySpan.appendChild(newlineWrapper);
        } else {
          const isWhitespace = char === " " || char === "\t";

          if (isWhitespace) {
            if (!currentWordSpan) {
              currentWordSpan = document.createElement("span");
              currentWordSpan.className = WORD_CLASS;
              keySpan.appendChild(currentWordSpan);
            }
            inTrailingSpaces = true;
          } else {
            if (inTrailingSpaces || !currentWordSpan) {
              currentWordSpan = document.createElement("span");
              currentWordSpan.className = WORD_CLASS;
              keySpan.appendChild(currentWordSpan);
              inTrailingSpaces = false;
            }
          }

          const charSpan = document.createElement("span");
          charSpan.id = `${orderKey}-${index}`;
          charSpan.className = "relative inline-block whitespace-pre h-12 align-top";
          charSpan.textContent = char;

          appendCarets(charSpan, index, "left");
          if (isLastChar) appendCarets(charSpan, index + 1, "right");

          const hitLeft = document.createElement("span");
          hitLeft.className = "absolute left-0 top-0 w-1/2 h-full cursor-text";
          makeCaretTarget(hitLeft, index);
          charSpan.appendChild(hitLeft);

          const hitRight = document.createElement("span");
          hitRight.className = "absolute right-0 top-0 w-1/2 h-full cursor-text";
          makeCaretTarget(hitRight, index + 1);
          charSpan.appendChild(hitRight);

          currentWordSpan.appendChild(charSpan);
        }
      });
    }

    element.appendChild(keySpan);

    if (focusedNodeOrderKey === orderKey) {
      scrollCursorIntoView();
    }
  };

  unsubscribe = editorStore.subscribe(render, [orderKey]);

  render();

  element.destroy = () => {
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
  };

  return element;
}
