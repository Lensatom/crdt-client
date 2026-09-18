import { createDomEditorNode } from "../helpers/domEditorNode";
import { debufferOrderKey, generateOrderKey } from "../helpers/orderKey";
import { MAX_NODE_SIZE } from "../stores/editorStore";

export const useEditorWithOperations = ({
  editorStore,
  personalBuffer,
  broadcastOperation,
  focus
}: any) => {

  console.log(personalBuffer)

  const appendSameNode = ({ currentNode, value }: any) => {
    editorStore.appendValue(currentNode.orderKey, value);
    editorStore.updateFocus(currentNode.orderKey, editorStore.focusedAt + value.length);

    broadcastOperation([{
      type: "insert",
      orderKey: currentNode.orderKey,
      start: editorStore.focusedAt - value.length,
      value: value,
    }])
    return
  }

  const appendNewNode = ({ currentNode, value }: any) => {
    const rightOrderKey = editorStore.next(currentNode?.orderKey)?.orderKey ?? null
    const newOrderKey = generateOrderKey({
      leftOrderKey: currentNode?.orderKey ?? null,
      rightOrderKey,
      personalBuffer
    });

    editorStore.insert(newOrderKey, value);

    const newNodeEl = createDomEditorNode(newOrderKey, focus)
    const rightNodeEl = document.getElementById(rightOrderKey)

    if (rightOrderKey && rightNodeEl) {
      rightNodeEl.before(newNodeEl)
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

  const appendMany = ({ currentNode, value }: any) => {
    const nodeValue = value.slice(0, Math.min(MAX_NODE_SIZE, value.length))
    const newOrderKey = generateOrderKey({
      leftOrderKey: currentNode?.orderKey ?? null,
      rightOrderKey: null,
      personalBuffer
    });

    const newNodeEl = createDomEditorNode(newOrderKey, focus)
    const nextNode = editorStore.next(currentNode?.orderKey)?.orderKey ?? null
    const nextNodeEl = document.getElementById(nextNode)

    if (nextNode && nextNodeEl) {
      nextNodeEl.before(newNodeEl)
    } else {
      document.getElementById("editor-container")?.appendChild(newNodeEl)
    }

    editorStore.insert(newOrderKey, nodeValue);

    broadcastOperation([{
      type: "insert",
      orderKey: newOrderKey,
      start: 0,
      value: nodeValue
    }])

    if (value.length > MAX_NODE_SIZE) {
      appendMany({ currentNode: { orderKey: newOrderKey }, value: value.slice(MAX_NODE_SIZE) })
      return
    }

    editorStore.updateFocus(newOrderKey, nodeValue.length)

    return
  }

  const addNodeBetween = ({ currentNode, value }: any) => {
    const rightNode = editorStore.next(editorStore.focusedNodeOrderKey)

    const firstOrderKeyBetween = generateOrderKey({
      leftOrderKey: editorStore.focusedNodeOrderKey,
      rightOrderKey: rightNode?.orderKey,
      personalBuffer
    })
    const secondOrderKeyBetween = generateOrderKey({
      leftOrderKey: firstOrderKeyBetween,
      rightOrderKey: rightNode?.orderKey,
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

  const deleteBackward = ({ currentNode }: any) => {
    const rightNode = editorStore.next(editorStore.focusedNodeOrderKey)
    const leftNode = editorStore.prev(editorStore.focusedNodeOrderKey)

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
      const rightNodeEl = document.getElementById(rightNode?.orderKey ?? null)
      if (rightNodeEl) {
        rightNodeEl.before(secondNodeEl)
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

  const deleteForward = ({ currentNode }: any) => {
    const rightNode = editorStore.next(editorStore.focusedNodeOrderKey)
    const leftNode = editorStore.prev(editorStore.focusedNodeOrderKey)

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
      const rightNodeEl = document.getElementById(rightNode?.orderKey ?? null)
      if (rightNodeEl) {
        rightNodeEl.before(secondNodeEl)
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
      editorStore.updateFocus(null, 0)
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
  }: any) => {
    const currentNode = editorStore.nodeAtOrderKey(editorStore.focusedNodeOrderKey)
    const { userBuffer } = debufferOrderKey(currentNode?.orderKey ?? "")

    if (action === "add") {
      if (value.length > 1) {
        appendMany({ currentNode, value })
        return
      }

      if (!currentNode) {
        appendNewNode({ currentNode, value })
        return
      }

      if (editorStore.focusedAt === currentNode.value.length) {
        if (currentNode.isFull || userBuffer !== personalBuffer) {
          appendNewNode({ currentNode, value })
          return
        }
        appendSameNode({ currentNode, value })
      } else {
        addNodeBetween({ currentNode, value })
      }
    } else if (action === "delete") {
      if (!currentNode) return

      if (value === "backspace") {
        deleteBackward({ currentNode })
      } else if (value === "delete") {
        deleteForward({ currentNode })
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
    console.log({ operations })
    operations.forEach(({ userBuffer, type, orderKey, start, value, metadata }) => {
      const node = editorStore.nodeAtOrderKey(orderKey)
      if (type === "insert") {
        if (!node) {
          editorStore.insert(orderKey, value)
          const newNodeEl = createDomEditorNode(orderKey, focus)
          const prevNode = editorStore.prev(orderKey)?.orderKey ?? null
          const nextNode = editorStore.next(orderKey)?.orderKey ?? null
          const prevNodeEl = document.getElementById(prevNode)
          const nextNodeEl = document.getElementById(nextNode)

          if (prevNode && prevNodeEl) {
            prevNodeEl.after(newNodeEl)
          } else if (nextNode && nextNodeEl) {
            nextNodeEl.before(newNodeEl)
          } else {
            document.getElementById("editor-container")?.append(newNodeEl)
          }
          return
        } else {
          const newValue = node.value + value
          editorStore.updateValue(orderKey, newValue)
        }
      } else if (type === "insert-between") {
        const currentNode = editorStore.nodeAtOrderKey(orderKey)
        if (!currentNode || !metadata) return

        const valueBeforeEditPoint = currentNode.value.slice(0, start)
        const valueAfterEditPoint = currentNode.value.slice(start, currentNode.value.length)

        const firstNode = createDomEditorNode(metadata.firstNodeOrderKey as string, focus)
        const secondNode = createDomEditorNode(metadata.secondNodeOrderKey as string, focus)

        const currentNodeEl = document.getElementById(orderKey)
        if (currentNodeEl) {
          currentNodeEl.after(firstNode)
          firstNode.after(secondNode)
        }

        editorStore.updateValue(orderKey, valueBeforeEditPoint)
        editorStore.insert(metadata.firstNodeOrderKey, value)
        editorStore.insert(metadata.secondNodeOrderKey, valueAfterEditPoint)
      } else if (type === "delete") {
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