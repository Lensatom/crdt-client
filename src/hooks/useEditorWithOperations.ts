import { createDomEditorNode } from "../helpers/domEditorNode";
import { generateOrderKey } from "../helpers/orderKey";

export const useEditorWithOperations = ({
  editorStore,
  personalBuffer,
  focus
}: any) => {

  const appendSameNode = ({ currentNode, value }: any) => {
    editorStore.appendValue(currentNode.orderKey, value);
    editorStore.updateFocus(currentNode.orderKey, editorStore.focusedAt + value.length);
    return
  }

  const appendNewNode = ({ currentNode, value }: any) => {
    const newOrderKey = generateOrderKey({
      leftOrderKey: currentNode?.orderKey ?? null,
      rightOrderKey: null,
      personalBuffer
    });

    const newNodeEl = createDomEditorNode(newOrderKey, focus)
    const nextNode = editorStore.next(currentNode?.orderKey)?.orderKey ?? null
    const nextNodeEl = document.getElementById(nextNode)

    console.log(nextNode?.orderKey)

    if (nextNode && nextNodeEl) {
      nextNodeEl.before(newNodeEl)
    } else {
      document.getElementById("editor-container")?.appendChild(newNodeEl)
    }

    editorStore.insert(newOrderKey, value);
    editorStore.updateFocus(newOrderKey, value.length)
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
      console.log("Found")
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
    return
  }

  const deleteForwardSameNode = ({ currentNode }: any) => {
    const newValue = currentNode.value.slice(0, editorStore.focusedAt) + currentNode.value.slice(editorStore.focusedAt + 1)
    editorStore.updateValue(currentNode.orderKey, newValue)
    editorStore.updateFocus(currentNode.orderKey, editorStore.focusedAt)
  }

  const deleteBackwardSameNode = ({ currentNode }: any) => {
    const newValue = currentNode.value.slice(0, editorStore.focusedAt - 1) + currentNode.value.slice(editorStore.focusedAt)
    editorStore.updateValue(currentNode.orderKey, newValue)
    editorStore.updateFocus(currentNode.orderKey, editorStore.focusedAt - 1)
  }

  const deleteForwardNextNode = ({ currentNode }: any) => {
    const nextNode = editorStore.next(currentNode.orderKey)
    if (!nextNode) return
    const newValue = currentNode.value.slice(0, editorStore.focusedAt) + nextNode.value.slice(1)
    editorStore.updateValue(currentNode.orderKey, newValue)
    editorStore.delete(nextNode.orderKey)
    editorStore.updateFocus(currentNode.orderKey, 1)
  }

  const deleteBackwardPrevNode = ({ currentNode }: any) => {
    const prevNode = editorStore.prev(currentNode.orderKey)
    console.log("coming fromP:", currentNode.orderKey)
    // console.log("prev is:", prevNode.or)
    if (!prevNode) return
    console.log("Deleting", editorStore.focusedAt)
    const newValue = prevNode.value.slice(0, editorStore.focusedAt - 1) + currentNode.value.slice(editorStore.focusedAt)
    editorStore.updateValue(prevNode.orderKey, newValue)
    editorStore.delete(currentNode.orderKey)
    editorStore.updateFocus(prevNode.orderKey, editorStore.focusedAt - 1)
  }

  const changeEditorContent = ({
    action, value, userBuffer
  }: any) => {
    const currentNode = editorStore.nodeAtOrderKey(editorStore.focusedNodeOrderKey)

    switch (action) {
      case "add":
        if (!currentNode) {
          appendNewNode({ currentNode, value })
          return
        }

        if (editorStore.focusedAt === currentNode.value.length) {
          if (currentNode.isFull) {
            appendNewNode({ currentNode, value })
            return
          }
          appendSameNode({ currentNode, value })
        } else {
          addNodeBetween({ currentNode, value })
        }
        break;

      case "delete":
        if (!currentNode) return

        if (value === "backspace") {
          if (editorStore.focusedAt === 0) {
            deleteBackwardPrevNode({ currentNode })
            return
          }
          deleteBackwardSameNode({ currentNode })
        } else if (value === "delete") {
          if (editorStore.focusedAt === currentNode.value.length) {
            deleteForwardNextNode({ currentNode })
            return
          }
          deleteForwardSameNode({ currentNode })
        }
        break;

      default:
        break;
    }
  }

  return {
    changeEditorContent
  }
}