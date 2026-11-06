import { createDomEditorNode } from "../_helpers/domEditorNode";
import { debufferOrderKey, generateOrderKey } from "../_helpers/orderKey";
import { EditorStore, MAX_NODE_SIZE } from "../_stores/editorStore";

export interface IInsertOperation {
  type: "insert";
  orderKey: string;
  start: number;
  value: string;
  metadata?: {
    nextNodeOrderKey?: string | null;
  };
}

export interface IInsertBetweenOperation {
  type: "insert-between",
  orderKey: string,
  start: number,
  value: string,
  metadata: {
    firstNodeOrderKey: string,
    secondNodeOrderKey: string
  },
}

export interface IDeleteOperation {
  type: "delete",
  orderKey: string,
  start: number,
  value: "",
  metadata: {
    end: number,
    secondOrderKey: string
  }
}

export const useEditorWithOperations = ({
  editorStore,
  personalBuffer = "0000",
  broadcastOperation,
  focus
}: {
  editorStore: EditorStore
  personalBuffer: string
  broadcastOperation: (operations: Array<IInsertOperation | IInsertBetweenOperation | IDeleteOperation>) => void
  focus: () => void
}) => {
  const appendSameNode = ({ value }: { value: string }) => {
    const currentNodeOrderKey = editorStore.focusedNodeOrderKey
    const nextNodeOrderKey = editorStore.next(currentNodeOrderKey)?.orderKey ?? null

    if (!currentNodeOrderKey) return

    editorStore.appendValue(currentNodeOrderKey, value);
    editorStore.updateFocus(currentNodeOrderKey, editorStore.focusedAt + value.length);

    broadcastOperation([{
      type: "insert",
      orderKey: currentNodeOrderKey,
      start: editorStore.focusedAt - value.length,
      value: value,
      metadata: {
        nextNodeOrderKey
      }
    }])
    return
  }

  const appendNewNode = ({ value }: { value: string }) => {
    const currentNodeOrderKey = editorStore.focusedNodeOrderKey ?? "A"

    const newOrderKey = generateOrderKey({
      leftOrderKey: currentNodeOrderKey,
      rightOrderKey: editorStore.next(currentNodeOrderKey)?.orderKey ?? null,
      personalBuffer
    });

    editorStore.insert(newOrderKey, value);

    const newNodeEl = createDomEditorNode(newOrderKey, focus)
    const currentNodeEl = document.getElementById(currentNodeOrderKey)

    if (currentNodeOrderKey && currentNodeEl) {
      currentNodeEl.after(newNodeEl)
    } else {
      document.getElementById("editor-container")?.appendChild(newNodeEl)
    }

    editorStore.updateFocus(newOrderKey, value.length)

    broadcastOperation([{
      type: "insert",
      orderKey: newOrderKey,
      start: 0,
      value: value
    }])

    return
  }

  const appendMany = ({ value }: { value: string }) => {
    const currentNodeOrderKey = editorStore.focusedNodeOrderKey ?? "A"

    const nodeValue = value.slice(0, Math.min(MAX_NODE_SIZE, value.length))

    const nextNodeOrderKey = editorStore.next(currentNodeOrderKey)?.orderKey ?? null

    const newOrderKey = generateOrderKey({
      leftOrderKey: currentNodeOrderKey ?? "A",
      rightOrderKey: nextNodeOrderKey,
      personalBuffer
    });

    editorStore.insert(newOrderKey, nodeValue);

    const newNodeEl = createDomEditorNode(newOrderKey, focus)
    const currentNodeEl = document.getElementById(currentNodeOrderKey)

    if (currentNodeEl) {
      currentNodeEl.after(newNodeEl)
    } else {
      document.getElementById("editor-container")?.appendChild(newNodeEl)
    }

    editorStore.updateFocus(newOrderKey, nodeValue.length)

    broadcastOperation([{
      type: "insert",
      orderKey: newOrderKey,
      start: 0,
      value: nodeValue
    }])

    if (value.length > MAX_NODE_SIZE) {
      appendMany({ value: value.slice(MAX_NODE_SIZE) })
      return
    }

    return
  }

  const prependNewNode = ({ value }: { value: string }) => {
    const currentNodeOrderKey = editorStore.focusedNodeOrderKey
    if (!currentNodeOrderKey) return

    const newOrderKey = generateOrderKey({
      leftOrderKey: editorStore.prev(currentNodeOrderKey)?.orderKey ?? "A",
      rightOrderKey: currentNodeOrderKey,
      personalBuffer
    });

    editorStore.insert(newOrderKey, value);

    const newNodeEl = createDomEditorNode(newOrderKey, focus)
    const currentNodeEl = document.getElementById(currentNodeOrderKey)

    if (currentNodeOrderKey && currentNodeEl) {
      currentNodeEl.before(newNodeEl)
    } else {
      document.getElementById("editor-container")?.prepend(newNodeEl)
    }

    editorStore.updateFocus(newOrderKey, value.length)

    broadcastOperation([{
      type: "insert",
      orderKey: newOrderKey,
      start: 0,
      value: value
    }])

    return
  }

  const prependMany = ({ value }: { value: string }) => {
    const currentNodeOrderKey = editorStore.focusedNodeOrderKey
    if (!currentNodeOrderKey) return

    const nodeValue = value.slice(0, Math.min(MAX_NODE_SIZE, value.length))

    const prevNodeOrderKey = editorStore.prev(currentNodeOrderKey)?.orderKey ?? "A"

    const newOrderKey = generateOrderKey({
      leftOrderKey: prevNodeOrderKey,
      rightOrderKey: currentNodeOrderKey,
      personalBuffer
    });

    editorStore.insert(newOrderKey, nodeValue);

    const newNodeEl = createDomEditorNode(newOrderKey, focus)
    const currentNodeEl = document.getElementById(currentNodeOrderKey)

    if (currentNodeEl) {
      currentNodeEl.before(newNodeEl)
    } else {
      document.getElementById("editor-container")?.prepend(newNodeEl)
    }

    editorStore.updateFocus(newOrderKey, nodeValue.length)

    broadcastOperation([{
      type: "insert",
      orderKey: newOrderKey,
      start: 0,
      value: nodeValue
    }])

    if (value.length > MAX_NODE_SIZE) {
      appendMany({ value: value.slice(MAX_NODE_SIZE) })
      return
    }

    return
  }

  const addNodeBetween = ({ value }: { value: string }) => {
    const currentNodeOrderKey = editorStore.focusedNodeOrderKey
    if (!currentNodeOrderKey) return

    const currentNode = editorStore.nodeAtOrderKey(currentNodeOrderKey)
    if (!currentNode) return

    const rightNode = editorStore.next(currentNodeOrderKey)

    const firstOrderKeyBetween = generateOrderKey({
      leftOrderKey: currentNodeOrderKey,
      rightOrderKey: rightNode?.orderKey ?? null,
      personalBuffer
    })
    const secondOrderKeyBetween = generateOrderKey({
      leftOrderKey: firstOrderKeyBetween,
      rightOrderKey: rightNode?.orderKey ?? null,
      personalBuffer
    })

    const valueBeforeEditPoint = currentNode.value.slice(0, editorStore.focusedAt)
    const valueAfterEditPoint = currentNode.value.slice(editorStore.focusedAt)

    const firsttNodeEl = createDomEditorNode(firstOrderKeyBetween, focus)
    const secondNodeEl = createDomEditorNode(secondOrderKeyBetween, focus)

    const currentNodeEl = document.getElementById(currentNode?.orderKey ?? null)

    if (currentNodeEl) {
      currentNodeEl.after(firsttNodeEl)
      firsttNodeEl.after(secondNodeEl)
    } else {
      document.getElementById("editor-container")?.appendChild(firsttNodeEl)
      firsttNodeEl.after(secondNodeEl)
    }

    editorStore.updateValue(currentNode.orderKey, valueBeforeEditPoint)
    editorStore.insert(firstOrderKeyBetween, value)
    editorStore.insert(secondOrderKeyBetween, valueAfterEditPoint)
    editorStore.updateFocus(firstOrderKeyBetween, value.length)

    broadcastOperation([
      {
        type: "insert-between",
        orderKey: currentNode.orderKey,
        start: valueBeforeEditPoint.length,
        value: value,
        metadata: {
          firstNodeOrderKey: firstOrderKeyBetween,
          secondNodeOrderKey: secondOrderKeyBetween
        },
      }
    ])

    return
  }


  const deleteBackward = () => {
    const currentNodeOrderKey = editorStore.focusedNodeOrderKey
    if (!currentNodeOrderKey) return

    const currentNode = editorStore.nodeAtOrderKey(currentNodeOrderKey)
    if (!currentNode) return

    const rightNode = editorStore.next(currentNodeOrderKey)
    const leftNode = editorStore.prev(currentNodeOrderKey)

    const secondOrderKey = generateOrderKey({
      leftOrderKey: currentNode.orderKey,
      rightOrderKey: rightNode?.orderKey ?? null,
      personalBuffer
    })

    const firstNodeValue = currentNode.value.slice(0, editorStore.focusedAt - 1)
    const secondNodeValue = currentNode.value.slice(editorStore.focusedAt)

    editorStore.updateValue(currentNode.orderKey, firstNodeValue)

    if (firstNodeValue) {
      editorStore.updateFocus(currentNode.orderKey, editorStore.focusedAt - 1)
    } else {
      if (leftNode) {
        editorStore.updateFocus(leftNode.orderKey, leftNode.value.length)
      }
    }

    if (secondNodeValue) {
      const secondNodeEl = createDomEditorNode(secondOrderKey, focus)
      if (rightNode) {
        const rightNodeEl = document.getElementById(rightNode.orderKey)
        rightNodeEl?.before(secondNodeEl)
      } else {
        document.getElementById("editor-container")?.appendChild(secondNodeEl)
      }
      editorStore.insert(secondOrderKey, secondNodeValue)
    }

    broadcastOperation([
      {
        type: "delete",
        orderKey: currentNode.orderKey,
        start: firstNodeValue.length + 1,
        value: "",
        metadata: {
          end: firstNodeValue.length - 1,
          secondOrderKey: secondOrderKey
        },
      }
    ])
  }


  const deleteForward = () => {
    const currentNodeOrderKey = editorStore.focusedNodeOrderKey
    if (!currentNodeOrderKey) return

    const currentNode = editorStore.nodeAtOrderKey(currentNodeOrderKey)
    if (!currentNode) return

    const rightNode = editorStore.next(currentNodeOrderKey)
    const leftNode = editorStore.prev(currentNodeOrderKey)

    const secondOrderKey = generateOrderKey({
      leftOrderKey: currentNode.orderKey,
      rightOrderKey: rightNode?.orderKey ?? null,
      personalBuffer
    })

    const firstNodeValue = currentNode.value.slice(0, editorStore.focusedAt)
    const secondNodeValue = currentNode.value.slice(editorStore.focusedAt + 1)

    editorStore.updateValue(currentNode.orderKey, firstNodeValue)

    if (secondNodeValue) {
      const secondNodeEl = createDomEditorNode(secondOrderKey, focus)
      if (rightNode?.orderKey) {
        const rightNodeEl = document.getElementById(rightNode.orderKey)
        rightNodeEl?.before(secondNodeEl)
      } else {
        document.getElementById("editor-container")?.appendChild(secondNodeEl)
      }
      editorStore.insert(secondOrderKey, secondNodeValue)
      editorStore.updateFocus(secondOrderKey, 0)
    } else if (rightNode) {
      editorStore.updateFocus(rightNode.orderKey, 0)
    } else if (firstNodeValue) {
      editorStore.updateFocus(currentNode.orderKey, firstNodeValue.length)
    } else if (leftNode) {
      editorStore.updateFocus(leftNode.orderKey, leftNode.value.length)
    } else {
      editorStore.updateFocus("", 0)
    }

    broadcastOperation([
      {
        type: "delete",
        orderKey: currentNode.orderKey,
        start: firstNodeValue.length + 1,
        value: "",
        metadata: {
          end: firstNodeValue.length - 1,
          secondOrderKey: secondOrderKey
        },
      }
    ])
  }


  const changeEditorContent = ({
    action, value
  }: { action: "add" | "delete", value: string }) => {
    const currentNode = editorStore.nodeAtOrderKey(editorStore.focusedNodeOrderKey as string)

    if (action === "add") {
      if (editorStore.root === null) {
        if (value.length > 1) {
          appendMany({ value })
        } else {
          appendNewNode({ value })
        }
      } else if (editorStore.focusedAt === 0 && currentNode!.value.length > 0) {
        if (value.length > 1) {
          prependMany({ value })
        } else {
          prependNewNode({ value })
        }
      } else if (editorStore.focusedAt === currentNode?.value.length) {
        if (value.length > 1) {
          appendMany({ value })
        } else if (currentNode.isFull) {
          appendNewNode({ value })
        } else {
          appendSameNode({ value })
        }
      } else {
        addNodeBetween({ value })
      }
    } else if (action === "delete") {
      if (!currentNode) return

      if (value === "backspace") {
        deleteBackward()
      } else if (value === "delete") {
        deleteForward()
      }
    }
  }

  interface EffectExternalChangesArg {
    userBuffer: string;
    type: string;
    orderKey: string;
    start: number;
    value: string;
    metadata?: Record<string, unknown>
  }
  const effectExternalChanges = (operations: EffectExternalChangesArg[]) => {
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
    changeEditorContent,
    effectExternalChanges
  }
}