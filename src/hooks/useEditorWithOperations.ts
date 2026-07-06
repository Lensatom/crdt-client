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

  const changeEditorContent = ({
    action, value, userBuffer
  }: any) => {
    switch (action) {
      case "add":
        const currentNode = editorStore.nodeAtOrderKey(editorStore.focusedNodeOrderKey)

        if (!currentNode) {
          appendNewNode({
            currentNode,
            value
          })
          break;
        }

        if (editorStore.focusedAt === currentNode.value.length) {
          if (currentNode.isFull) {
            appendNewNode({
              currentNode,
              value
            })
          } else {
            appendSameNode({
              currentNode,
              value
            })
          }
        } else {
          addNodeBetween({
            currentNode,
            value
          })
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