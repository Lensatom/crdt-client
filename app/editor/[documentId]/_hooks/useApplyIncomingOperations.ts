import { createDomEditorNode } from "../_helpers/domEditorNode";
import { generateOrderKey } from "../_helpers/orderKey";
import { EditorStore } from "../_stores/editorStore";

interface IUseApplyIncomingOperationsProps {
  editorStore: EditorStore
  personalBuffer: string
  focus: () => void
}

export const useApplyIncomingOperations = ({
  editorStore,
  personalBuffer,
  focus
}: IUseApplyIncomingOperationsProps) => {
  interface IncomingOperation {
    userBuffer: string;
    type: string;
    orderKey: string;
    start: number;
    value: string;
    metadata?: Record<string, unknown>
  }
  const applyIncomingOperations = (operations: IncomingOperation[]) => {
    operations.forEach(({ type, orderKey, start, value, metadata }) => {
      const node = editorStore.nodeAtOrderKey(orderKey)
      if (type === "insert") {
        if (editorStore.root === null) {
          editorStore.updateFocus(orderKey, 0)
        }
        if (!node) {
          editorStore.insert(orderKey, value)
          const newNodeEl = createDomEditorNode(orderKey, focus)
          const prevNode = editorStore.prev(orderKey)?.orderKey ?? null
          const nextNode = editorStore.next(orderKey)?.orderKey ?? null

          if (prevNode) {
            const prevNodeEl = document.getElementById(prevNode)
            if (prevNodeEl) {
              prevNodeEl.after(newNodeEl)
            }
          } else if (nextNode) {
            const nextNodeEl = document.getElementById(nextNode)
            if (nextNodeEl) {
              nextNodeEl.before(newNodeEl)
            }
          } else {
            document.getElementById("editor-container")?.append(newNodeEl)
          }
          return
        } else {
          if (start > node.value.length) {
            const firstOrderKeyBetween = generateOrderKey({
              leftOrderKey: orderKey,
              rightOrderKey: metadata?.rightNodeOrderKey as string,
              personalBuffer
            })
            const secondOrderKeyBetween = generateOrderKey({
              leftOrderKey: firstOrderKeyBetween,
              rightOrderKey: metadata?.rightNodeOrderKey as string,
              personalBuffer
            })
            const secondOrderKeyBetweenNode = editorStore.nodeAtOrderKey(secondOrderKeyBetween)
            const newValue = secondOrderKeyBetweenNode?.value + value
            editorStore.updateValue(secondOrderKeyBetween, newValue)
          } else {
            const newValue = node.value + value
            editorStore.updateValue(orderKey, newValue)
          }
        }
      } else if (type === "insert-between") {
        const nodeToAdd = editorStore.nodeAtOrderKey(orderKey)
        if (!nodeToAdd || !metadata) return

        const valueBeforeEditPoint = nodeToAdd.value.slice(0, start)
        const valueAfterEditPoint = nodeToAdd.value.slice(start, nodeToAdd.value.length)

        const firstNode = createDomEditorNode(metadata.firstNodeOrderKey as string, focus)
        const secondNode = createDomEditorNode(metadata.secondNodeOrderKey as string, focus)

        const currentNodeEl = document.getElementById(orderKey)
        if (currentNodeEl) {
          currentNodeEl.after(firstNode)
          firstNode.after(secondNode)
        }

        editorStore.updateValue(orderKey, valueBeforeEditPoint)
        editorStore.insert(metadata.firstNodeOrderKey as string, value)
        editorStore.insert(metadata.secondNodeOrderKey as string, valueAfterEditPoint)


        if (editorStore.focusedNodeOrderKey === orderKey && editorStore.focusedAt > start) {
          editorStore.updateFocus(metadata.secondNodeOrderKey as string, editorStore.focusedAt - start)
          console.log(editorStore.focusedNodeOrderKey, editorStore.focusedAt)
        }
      } else if (type === "delete") {
        if (!node) return
        const startPoint = Math.min(start, metadata?.end as number)
        const endPoint = Math.max(start, metadata?.end as number)
        const currentNodeValue = node.value.slice(0, startPoint + 1)
        const secondNodeValue = node.value.slice(endPoint)
        editorStore.updateValue(orderKey, currentNodeValue)

        if (secondNodeValue) {
          const secondNodeEl = createDomEditorNode(metadata?.secondOrderKey as string, focus)
          const currentNodeEl = document.getElementById(orderKey)
          if (currentNodeEl) {
            currentNodeEl.after(secondNodeEl)
          } else {
            document.getElementById("editor-container")?.appendChild(secondNodeEl)
          }
          editorStore.insert(metadata?.secondOrderKey as string, secondNodeValue)
        }
      }
    })
  }

  return {
    applyIncomingOperations
  }
}