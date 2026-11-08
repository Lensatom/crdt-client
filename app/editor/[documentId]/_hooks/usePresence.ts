import { RefObject, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Socket } from "socket.io-client";
import { getAnimal } from "../_helpers/animals";
import { getCursorColor } from "../_helpers/cursorColor";

interface PresenceUser {
  clientId: string;
  animal: string;
  color: string;
}

export interface PresencePerson extends PresenceUser {
  isYou: boolean;
}

interface IUsePresenceProps {
  socketRef: RefObject<Socket | null>;
  isConnected: boolean;
}

let me: { animal: string; color: string } | null = null;
const getMe = () => (me ??= { animal: getAnimal(), color: getCursorColor() });
const subscribeToMe = () => () => {};

export const usePresence = ({ socketRef, isConnected }: IUsePresenceProps) => {
  const you = useSyncExternalStore(subscribeToMe, getMe, () => null);
  const [others, setOthers] = useState<PresenceUser[]>([]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!isConnected || !socket) return;

    const handleJoined = (user: PresenceUser) => {
      setOthers((prev) => [...prev.filter((p) => p.clientId !== user.clientId), user]);
    };
    const handleLeft = ({ clientId }: { clientId: string }) => {
      setOthers((prev) => prev.filter((p) => p.clientId !== clientId));
    };
    socket.on("presence:joined", handleJoined);
    socket.on("presence:left", handleLeft);

    socket
      .timeout(5000)
      .emitWithAck("presence:join", getMe())
      .then((list: PresenceUser[]) => {
        setOthers((prev) => {
          const byId = new Map(prev.map((p) => [p.clientId, p]));
          for (const user of list) byId.set(user.clientId, user);
          return [...byId.values()];
        });
      })
      .catch(() => {});

    return () => {
      socket.off("presence:joined", handleJoined);
      socket.off("presence:left", handleLeft);
      setOthers([]);
    };
  }, [socketRef, isConnected]);

  return useMemo<PresencePerson[]>(
    () => [
      ...(you ? [{ clientId: "you", ...you, isYou: true }] : []),
      ...others.map((user) => ({ ...user, isYou: false })),
    ],
    [you, others],
  );
};
