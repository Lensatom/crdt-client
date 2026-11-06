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

  const pendingOperations: (IInsertOperation | IInsertBetweenOperation | IDeleteOperation)[] = [];

  let timeout: ReturnType<typeof setTimeout> | null = null;
  let isRunning = false;

  function addOperations(operation: (IInsertOperation | IInsertBetweenOperation | IDeleteOperation)[]) {
    pendingOperations.push(...operation);
  }

  async function syncOperations() {
    if (isRunning) return;

    isRunning = true;

    try {
      if (pendingOperations.length > 0) {
        const operations = pendingOperations.splice(0);

        try {
          await sendOperations(operations);
        } catch (error) {
          pendingOperations.unshift(...operations);
          throw error;
        }
      }
    } catch (error) {
      console.error('Operation sync failed:', error);
    } finally {
      isRunning = false;
      timeout = setTimeout(syncOperations, 1000);
    }
  }

  const broadcastOperations = (operations: (
    IInsertOperation |
    IInsertBetweenOperation |
    IDeleteOperation
  )[]) => {
    addOperations(operations);
  };

  const sendOperations = (operations: any) => {
    const payload = {
      userBuffer: personalBuffer,
      documentId: documentId,
      operations
    }
    console.log({ payload })
    socket.emit('createOperation', payload, (res: any) => { console.log("ws res", res) });
  }

  syncOperations();

  return { broadcastOperations }
}