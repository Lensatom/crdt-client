import { RefObject, useEffect } from "react";
import { Socket } from "socket.io-client";
import { getCursorColor } from "../_helpers/cursorColor";
import { EditorStore, RemoteCursor } from "../_stores/editorStore";

// Mirrors CursorUpdatedEvent on the server. `cursor: null` means that person's caret is hidden.
interface CursorUpdatedEvent {
  clientId: string;
  cursor: RemoteCursor | null;
}

// At most one cursor update per this many ms; the last position is always sent.
const SEND_INTERVAL_MS = 75;

interface IUseCursorPresenceProps {
  socketRef: RefObject<Socket | null>;
  isConnected: boolean;
  editorStore: EditorStore;
}

// Sends this user's caret to everyone else in the document, and shows theirs.
export const useCursorPresence = ({ socketRef, isConnected, editorStore }: IUseCursorPresenceProps) => {
  useEffect(() => {
    const socket = socketRef.current;
    if (!isConnected || !socket) return;

    const color = getCursorColor();

    // ---- receiving ----
    const handleCursorUpdated = ({ clientId, cursor }: CursorUpdatedEvent) => {
      editorStore.updateRemoteCursor(clientId, cursor);
    };
    socket.on("cursor:updated", handleCursorUpdated);

    // Catch up on everyone who was already here.
    socket
      .timeout(5000)
      .emitWithAck("cursor:list")
      .then((cursors: CursorUpdatedEvent[]) => {
        for (const { clientId, cursor } of cursors) editorStore.updateRemoteCursor(clientId, cursor);
      })
      .catch(() => {
        // Not critical: carets will show up as soon as those people move.
      });

    // ---- sending ----
    let lastSentAt = 0;
    let lastSent = "";
    let trailingTimer: ReturnType<typeof setTimeout> | undefined;

    const send = () => {
      clearTimeout(trailingTimer);
      trailingTimer = undefined;

      const orderKey = editorStore.focusedNodeOrderKey;
      const payload = orderKey
        ? { orderKey, index: editorStore.focusedAt, color }
        : null; // No caret (the editor lost focus), so hide it for everyone else.

      const serialized = JSON.stringify(payload);
      if (serialized === lastSent) return;
      lastSent = serialized;
      lastSentAt = Date.now();
      // volatile: if the connection is busy, skip stale positions instead of queueing them.
      socket.volatile.emit("cursor:update", payload);
    };

    // Throttle: send now if we haven't recently, otherwise once the interval has passed.
    const scheduleSend = () => {
      const wait = SEND_INTERVAL_MS - (Date.now() - lastSentAt);
      if (wait <= 0) send();
      else trailingTimer ??= setTimeout(send, wait);
    };

    const unsubscribe = editorStore.onLocalFocusChange(scheduleSend);
    // Share where we are right away, so people see us as soon as we (re)connect.
    send();

    return () => {
      unsubscribe();
      clearTimeout(trailingTimer);
      socket.off("cursor:updated", handleCursorUpdated);
      // Positions may be out of date after a disconnect; the next cursor:list refreshes them.
      editorStore.clearRemoteCursors();
    };
  }, [socketRef, isConnected, editorStore]);
};
