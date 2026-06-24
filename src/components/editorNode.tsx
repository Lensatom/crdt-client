import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { editorStore } from "../stores/editorStore";

interface IEditorNodeProps {
  orderKey: string;
  focus: () => void;
}

export function EditorNode({
  orderKey,
  focus
}: IEditorNodeProps) {

  const [nodeOrderKeys, setNodeOrderKeys] = useState([orderKey])
  const memoizedKeys = nodeOrderKeys.join(",");

  const subscribe = useCallback((onStoreChange: () => void) => {
    return editorStore.subscribe(onStoreChange, nodeOrderKeys);
  }, [memoizedKeys]);

  const getSnapshot = useCallback(() => {
    return editorStore.getSnapshot(nodeOrderKeys);
  }, [memoizedKeys]);

  const dataString = useSyncExternalStore(subscribe, getSnapshot);
  const data = useMemo(() => JSON.parse(dataString), [dataString]);

  const focusedNodeOrderKey = data[orderKey]?.focusedNodeOrderKey;
  const focusedAt = data[orderKey]?.focusedAt;

  const updateFocus = (key: string, index: number) => {
    focus();
    editorStore.updateFocus(key, index);
  }

  return (
    <span>
      {nodeOrderKeys.map((key) => {
        const node = data[key];
        if (!node) return null;
        console.log(node.value)
        return (
          <span key={key}>
            {node.value.length === 0 ? (
              <span
                onClick={() => updateFocus(key, 0)}
                className="relative inline-block w-1.5 h-[1.2em] align-middle cursor-text"
              >
                {focusedNodeOrderKey === key && focusedAt === 0 && (
                  <span className="absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]" />
                )}
              </span>
            ) : (
              node.value.split('').map((char: string, index: number) => {
                const isCaretLeft = focusedNodeOrderKey === key && focusedAt === index;
                const isCaretRight = focusedNodeOrderKey === key && focusedAt === index + 1 && index === node.value.length - 1;

                if (char === '\n') {
                  return (
                    <span key={`${key}-${index}`} className="inline">
                      {isCaretLeft && (
                        <span className="relative inline-block w-0 h-[1.2em] align-middle">
                          <span className="absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]" />
                        </span>
                      )}
                      <span className="relative inline-block w-0 h-[1.2em] align-middle">
                        <span onClick={(e) => { e.stopPropagation(); updateFocus(key, index); }} className="absolute right-0 top-0 w-3 h-full cursor-text" />
                      </span>
                      <br />
                      {isCaretRight && (
                        <span className="relative inline-block w-0 h-[1.2em] align-middle">
                          <span className="absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]" />
                        </span>
                      )}
                      <span className="relative inline-block w-0 h-[1.2em] align-middle">
                        <span onClick={(e) => { e.stopPropagation(); updateFocus(key, index + 1); }} className="absolute left-0 top-0 w-3 h-full cursor-text" />
                      </span>
                    </span>
                  )
                }

                return (
                  <span
                    key={`${key}-${index}`}
                    className="relative inline-block whitespace-pre"
                  >
                    {char}
                    {isCaretLeft && (
                      <span className="absolute left-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]" />
                    )}
                    {isCaretRight && (
                      <span className="absolute right-0 top-0 w-px h-full bg-black animate-[blink-cursor_1s_step-end_infinite]" />
                    )}
                    <span onClick={(e) => { e.stopPropagation(); updateFocus(key, index); }} className="absolute left-0 top-0 w-1/2 h-full cursor-text" />
                    <span onClick={(e) => { e.stopPropagation(); updateFocus(key, index + 1); }} className="absolute right-0 top-0 w-1/2 h-full cursor-text" />
                  </span>
                )
              })
            )}
          </span>
        );
      })}
    </span>
  )
}