import { toast } from "@/app/_components/ui/toast";
import { API_URL } from "@/app/_config/axios";
import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { EditorStore } from "../_stores/editorStore";
import { useApplyIncomingOperations } from "./useApplyIncomingOperations";

interface IUseOperationsSocketProps {
  documentId: string;
  editorStore: EditorStore;
  focus: () => void
}

export const useOperationsSocket = ({
  documentId,
  editorStore,
  focus
}: IUseOperationsSocketProps) => {

  // A ref, so other hooks always see the live socket (it's created inside the effect below).
  const socketRef = useRef<Socket | null>(null);
  const reconnectAttempt = useRef(0);
  const reconnectTimer = useRef<NodeJS.Timeout | null>(null);

  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [personalBuffer, setPersonalBuffer] = useState<string>("");

  const { applyIncomingOperations } = useApplyIncomingOperations({
    editorStore,
    personalBuffer,
    focus
  })

  useEffect(() => {
    const socket = io(`${API_URL}/operations`, {
      auth: { documentId }
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      reconnectAttempt.current = 0;
      setIsConnected(true);

      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
        reconnectTimer.current = null;
      }

      toast.dismiss("socket-connection");
      socket.emit(
        'getUserBuffer',
        {},
        ({ userBuffer }: { userBuffer: string }) => {
          setPersonalBuffer(userBuffer)
        });
    });

    socket.on('disconnect', (reason) => {
      setIsConnected(false);

      if (reason === 'io client disconnect') return;

      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
      }

      const baseDelay = 1000;
      const maxDelay = 30000;

      const exponentialDelay = Math.min(
        maxDelay,
        baseDelay * Math.pow(2, reconnectAttempt.current)
      );

      const delay = Math.random() * exponentialDelay;

      reconnectAttempt.current++;

      reconnectTimer.current = setTimeout(() => {
        socket.connect();
      }, delay);
    });

    socket.on('connect_error', () => {
      toast.error("Lost connection to the server. Your changes may not sync until it reconnects.", {
        id: "socket-connection",
        duration: 10000,
      });
    });

    socket.on('operationCreated', (newOp) => {
      console.log("received", newOp)
      applyIncomingOperations(newOp.operations)
    });

    return () => {
      socket.disconnect();
      if (socketRef.current === socket) socketRef.current = null;
    };
  }, [documentId]);

  return {
    socketRef,
    isConnected,
    personalBuffer
  }
}