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
      editorStore.updateFocus(leftNode.orderKey, leftNode.value.length)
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
          deleteBackward({ currentNode })
        } else if (value === "delete") {
          deleteForward({ currentNode })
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