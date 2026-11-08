import { RefObject, useCallback, useEffect, useRef } from "react";
import { Socket } from "socket.io-client";
import { toast } from "@/app/_components/ui/toast";
import { IDeleteOperation, IInsertBetweenOperation, IInsertOperation } from "./useEditorWithOperations";

type Operation = IInsertOperation | IInsertBetweenOperation | IDeleteOperation;

type CreateOperationAck =
  | { ok: true }
  | { ok: false; error: string; retryable: boolean };

interface Batch {
  batchId: string;
  operations: Operation[];
}

interface IUseBroadcastOperationsProps {
  socketRef: RefObject<Socket | null>;
  personalBuffer: string;
  documentId: string;
}

const SYNC_INTERVAL_MS = 200;
const ACK_TIMEOUT_MS = 5000;
const FAILURES_BEFORE_TOAST = 3;
const SYNC_TOAST_ID = "operation-sync";

export const useBroadcastOperations = ({
  socketRef,
  personalBuffer,
  documentId,
}: IUseBroadcastOperationsProps) => {
  const queue = useRef<Operation[]>([]);
  const inFlight = useRef<Batch | null>(null);
  const failureCount = useRef(0);
  const personalBufferRef = useRef(personalBuffer);

  useEffect(() => {
    personalBufferRef.current = personalBuffer;
  }, [personalBuffer]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    const handleFailure = (message: string) => {
      failureCount.current++;
      console.error("Operation sync failed:", message);
      if (failureCount.current >= FAILURES_BEFORE_TOAST) {
        toast.error("Your changes aren't saving. Retrying…", { id: SYNC_TOAST_ID, duration: 15000 });
      }
    };

    const handleSuccess = () => {
      inFlight.current = null;
      if (failureCount.current >= FAILURES_BEFORE_TOAST) toast.dismiss(SYNC_TOAST_ID);
      failureCount.current = 0;
    };

    const sync = async () => {
      const socket = socketRef.current;
      if (!socket?.connected) return;

      if (!inFlight.current) {
        if (queue.current.length === 0) return;
        inFlight.current = { batchId: crypto.randomUUID(), operations: queue.current.splice(0) };
      }
      const batch = inFlight.current;

      let ack: CreateOperationAck;
      try {
        ack = await socket.timeout(ACK_TIMEOUT_MS).emitWithAck("createOperation", {
          batchId: batch.batchId,
          userBuffer: personalBufferRef.current,
          documentId,
          operations: batch.operations,
        });
      } catch {
        handleFailure("no response from server");
        return;
      }

      if (ack?.ok) {
        handleSuccess();
      } else if (ack && !ack.retryable) {
        inFlight.current = null;
        failureCount.current = 0;
        console.error("Operation rejected:", ack.error);
        toast.error("Some of your changes couldn't be saved. Refresh the page to see the latest version.", {
          id: SYNC_TOAST_ID,
          duration: 15000,
        });
      } else {
        handleFailure(ack?.error ?? "unexpected response");
      }
    };

    const loop = async () => {
      try {
        await sync();
      } finally {
        if (!stopped) timer = setTimeout(loop, SYNC_INTERVAL_MS);
      }
    };
    loop();

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [socketRef, documentId]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (inFlight.current || queue.current.length > 0) e.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  const broadcastOperations = useCallback((operations: Operation[]) => {
    queue.current.push(...operations);
  }, []);

  return { broadcastOperations };
};
