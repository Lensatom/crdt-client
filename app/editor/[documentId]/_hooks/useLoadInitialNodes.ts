import { useEffect } from "react"
import { createDomEditorNode } from "../_helpers/domEditorNode"
import { EditorStore } from "../_stores/editorStore"
import { IDocumentNode } from "../_types/document"

interface IUseLoadInitialNodesProps {
  nodes: IDocumentNode[]
  editorStore: EditorStore
  focus: () => void
}

export const useLoadInitialNodes = ({
  nodes,
  editorStore,
  focus,
}: IUseLoadInitialNodesProps) => {
  useEffect(() => {
    if (!nodes) return

    const editorContainer = document.getElementById("editor-container")
    if (editorContainer) editorContainer.innerHTML = ""
    editorStore.clear()

    for (let index = 0; index < nodes.length; index++) {
      if (!nodes[index].content) continue

      editorStore.insert(nodes[index].orderKey, nodes[index].content);
      const newNodeEl = createDomEditorNode(nodes[index].orderKey, focus)
      if (index > 0 && nodes[index - 1].content) {
        const prevNodeEl = document.getElementById(nodes[index - 1].orderKey)
        prevNodeEl?.after(newNodeEl)
      } else {
        document.getElementById("editor-container")?.appendChild(newNodeEl)
      }
    }
  }, [nodes])
}