import { useEffect, useState } from "react";
import { generateOrderKey } from "../helpers/orderKey";

export const useEditorWithOperations = ({
  docTree,
  initialDocument,
  personalBuffer
}: any) => {

  const [document, setDocument] = useState<
    { key: string; value: string }[]
  >([])

  useEffect(() => {
    const output = []
    for (let i = 0; i < initialDocument.length; i++) {
      for (let j = 0; j < initialDocument[i].value.length; j++) {
        output.push({
          key: `${initialDocument[i].orderKey}${j}`,
          value: document[i].value[j]
        })
      }
    }
    setDocument(output);
  }, [])

  const changeEditorContent = ({
    action, position, value, userBuffer, orderKey
  }: any) => {
    const nodeAtPos = docTree.nodeAtPos(position - 1);

    switch (action) {
      case "insert-end":
        let newOrderKey = ""
        if (userBuffer !== personalBuffer) {
          if (!orderKey) break
          newOrderKey = orderKey
        } else {
          newOrderKey = generateOrderKey({
            leftOrderKey: nodeAtPos?.orderKey ?? null,
            rightOrderKey: null,
            personalBuffer: userBuffer,
          });
        }
        docTree.insert(newOrderKey, value);
        setDocument((document) => {
          const newDocument = [...document];
          for (let i = 0; i < value.length; i++) {
            newDocument.push({
              key: `${newOrderKey}${i}`,
              value: value[i]
            })
          }
          return newDocument;
        });

        break;

      case "append":
        if (nodeAtPos?.isFull || !nodeAtPos) {
          changeEditorContent({
            action: "insert-end",
            position: position,
            value: value,
            userBuffer: personalBuffer
          })
          break;
        }
        const nodeLength = nodeAtPos?.size
        docTree.appendValue(nodeAtPos?.orderKey, value);
        setDocument((document) => {
          const newDocument = [...document]
          for (let i = 0; i < value.length; i++) {
            newDocument.push({
              key: `${newDocument[position - nodeLength]?.key}${nodeAtPos?.value.length + i}`,
              value: newDocument[position - nodeLength]?.value + value[i]
            })
          }
          return newDocument;
        });
        break;

      default:
        break;
    }
  }

  return {
    document,
    changeEditorContent
  }
}