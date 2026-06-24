import { useState } from "react";
import { generateOrderKey } from "../helpers/orderKey";

export const useEditorWithOperations = ({
  editorStore,
  personalBuffer
}: any) => {

  const [orderKeysInOrder, setOrderKeysInOrder] = useState<string[]>([])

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

    editorStore.insert(newOrderKey, value);
    setOrderKeysInOrder((prev) => [...prev, newOrderKey])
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

    editorStore.updateValue(currentNode.orderKey, valueBeforeEditPoint)
    editorStore.insert(firstOrderKeyBetween, value)
    editorStore.insert(secondOrderKeyBetween, valueAfterEditPoint)

    const orderKeyIndex = orderKeysInOrder.indexOf(editorStore.focusedNodeOrderKey)
    setOrderKeysInOrder((prev) => [...prev.slice(0, orderKeyIndex + 1), firstOrderKeyBetween, secondOrderKeyBetween, ...prev.slice(orderKeyIndex + 1)])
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
    orderKeysInOrder,
    changeEditorContent
  }
}