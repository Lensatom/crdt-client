import { Socket } from "socket.io-client";
import { IDeleteOperation, IInsertBetweenOperation, IInsertOperation } from "./useEditorWithOperations";

interface IUseBroadcastOperationsProps {
  socket: Socket,
  personalBuffer: string,
  documentId: string,
}

export const useBroadcastOperations = ({
  socket,
  personalBuffer,
  documentId
}: IUseBroadcastOperationsProps) => {

  const broadcastOperations = (operations: (
    IInsertOperation |
    IInsertBetweenOperation |
    IDeleteOperation
  )[]) => {
    const payload = {
      userBuffer: personalBuffer,
      documentId: documentId,
      operations
    }
    console.log("sent", { payload })
    socket.emit('createOperation', payload);
  };

  return { broadcastOperations }
}