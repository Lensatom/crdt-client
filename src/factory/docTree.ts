import { KEY_CHARS } from "../constants/keyChars";

interface IDocNode {
  value: {
    orderKey: string;
    char: string;
  };
  left: IDocNode | null;
  right: IDocNode | null;
  size: number;
}

class DocNode {
  value: IDocNode["value"];
  left: IDocNode["left"];
  right: IDocNode["right"];
  size: IDocNode["size"];

  constructor(value: any) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.size = 1;
  }
}

export class DocTree {
  root: IDocNode | null;
  constructor() {
    this.root = null;
  }

  insert(value: IDocNode["value"]) {
    const newDocNode = new DocNode(value);
    if (!this.root) {
      this.root = newDocNode;
    } else {
      this.insertDocNode(this.root, newDocNode);
    }
  }

  private insertDocNode(root: IDocNode, newDocNode: IDocNode) {
    root.size++;
    if (newDocNode.value.orderKey < root.value.orderKey) {
      if (!root.left) {
        root.left = newDocNode;
      } else {
        this.insertDocNode(root.left, newDocNode);
      }
    } else {
      if (!root.right) {
        root.right = newDocNode;
      } else {
        this.insertDocNode(root.right, newDocNode);
      }
    }
  }

  delete(orderKey: string) {
    this.root = this.deleteNode(this.root, orderKey);
  }

  private deleteNode(root: IDocNode | null, orderKey: string): IDocNode | null {
    if (!root) return null;

    if (orderKey < root.value.orderKey) {
      root.left = this.deleteNode(root.left, orderKey);
    } else if (orderKey > root.value.orderKey) {
      root.right = this.deleteNode(root.right, orderKey);
    } else {
      if (!root.left) return root.right;
      if (!root.right) return root.left;

      let successor = root.right;
      while (successor.left) {
        successor = successor.left;
      }
      root.value = successor.value;
      root.right = this.deleteNode(root.right, successor.value.orderKey);
    }
    root.size--;
    return root;
  }

  getValueAtPos(
    pos: number,
    node: IDocNode | null = this.root,
  ): IDocNode["value"] | null | undefined {
    if (!node) return null;

    const leftSize = node.left?.size ?? 0;

    if (pos < leftSize) {
      return this.getValueAtPos(pos, node.left);
    }

    if (pos === leftSize) {
      return node.value;
    }

    if (pos > leftSize) {
      return this.getValueAtPos(pos - leftSize - 1, node.right);
    }
  }

  inOrder() {
    const result: IDocNode["value"][] = [];
    this.inOrderTraversal(this.root, result);
    return result;
  }

  private inOrderTraversal(node: IDocNode | null, result: IDocNode["value"][]) {
    if (!node) return;
    this.inOrderTraversal(node.left, result);
    result.push(node.value);
    this.inOrderTraversal(node.right, result);
  }
}
