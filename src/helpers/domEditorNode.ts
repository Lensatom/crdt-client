import { editorStore } from "../stores/editorStore";

export interface HTMLDomEditorNodeElement extends HTMLSpanElement {
  destroy: () => void;
}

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
    element.title = orderKey

    const focusedNodeOrderKey = node.focusedNodeOrderKey;
    const focusedAt = node.focusedAt;

    const keySpan = document.createElement("span");
    keySpan.className = getRandomColor(orderKey);

    if (node.value.length === 0) {
      const charSpan = document.createElement("span");
      charSpan.className = "relative inline-block w-1.5 h-[1.2em] align-middle cursor-text";
      charSpan.addEventListener("click", () => updateFocus(orderKey, 0));

      if (focusedNodeOrderKey === orderKey && focusedAt === 0) {
        const caret = document.createElement("span");
        caret.className = "absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]";
        charSpan.appendChild(caret);
      }
      keySpan.appendChild(charSpan);
    } else {
      node.value.split("").forEach((char: string, index: number) => {
        const isCaretLeft = focusedNodeOrderKey === orderKey && focusedAt === index;
        const isCaretRight =
          focusedNodeOrderKey === orderKey &&
          focusedAt === index + 1 &&
          index === node.value.length - 1;

        if (char === "\n") {
          const newlineWrapper = document.createElement("span");
          newlineWrapper.id = `${orderKey}-${index}`;
          newlineWrapper.className = "inline";

          if (isCaretLeft) {
            const caretWrapper = document.createElement("span");
            caretWrapper.className = "relative inline-block w-0 h-[1.2em] align-middle";
            const caret = document.createElement("span");
            caret.className = "absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]";
            caretWrapper.appendChild(caret);
            newlineWrapper.appendChild(caretWrapper);
          }

          const clickLeftWrapper = document.createElement("span");
          clickLeftWrapper.className = "relative inline-block w-0 h-[1.2em] align-middle";
          const clickLeft = document.createElement("span");
          clickLeft.className = "absolute right-0 top-0 w-3 h-full cursor-text";
          clickLeft.addEventListener("click", (e) => {
            e.stopPropagation();
            updateFocus(orderKey, index);
          });
          clickLeftWrapper.appendChild(clickLeft);
          newlineWrapper.appendChild(clickLeftWrapper);

          const br = document.createElement("br");
          newlineWrapper.appendChild(br);

          if (isCaretRight) {
            const caretWrapper = document.createElement("span");
            caretWrapper.className = "relative inline-block w-0 h-[1.2em] align-middle";
            const caret = document.createElement("span");
            caret.className = "absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]";
            caretWrapper.appendChild(caret);
            newlineWrapper.appendChild(caretWrapper);
          }

          const clickRightWrapper = document.createElement("span");
          clickRightWrapper.className = "relative inline-block w-0 h-[1.2em] align-middle";
          const clickRight = document.createElement("span");
          clickRight.className = "absolute left-0 top-0 w-3 h-full cursor-text";
          clickRight.addEventListener("click", (e) => {
            e.stopPropagation();
            updateFocus(orderKey, index + 1);
          });
          clickRightWrapper.appendChild(clickRight);
          newlineWrapper.appendChild(clickRightWrapper);

          keySpan.appendChild(newlineWrapper);
        } else {
          const charSpan = document.createElement("span");
          charSpan.id = `${orderKey}-${index}`;
          charSpan.className = "relative inline-block whitespace-pre";
          charSpan.textContent = char;

          if (isCaretLeft) {
            const caret = document.createElement("span");
            caret.className = "absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]";
            charSpan.appendChild(caret);
          }
          if (isCaretRight) {
            const caret = document.createElement("span");
            caret.className = "absolute right-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]";
            charSpan.appendChild(caret);
          }

          const hitLeft = document.createElement("span");
          hitLeft.className = "absolute left-0 top-0 w-1/2 h-full cursor-text";
          hitLeft.addEventListener("click", (e) => {
            e.stopPropagation();
            updateFocus(orderKey, index);
          });
          charSpan.appendChild(hitLeft);

          const hitRight = document.createElement("span");
          hitRight.className = "absolute right-0 top-0 w-1/2 h-full cursor-text";
          hitRight.addEventListener("click", (e) => {
            e.stopPropagation();
            updateFocus(orderKey, index + 1);
          });
          charSpan.appendChild(hitRight);

          keySpan.appendChild(charSpan);
        }
      });
    }

    element.appendChild(keySpan);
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
