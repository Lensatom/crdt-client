const MAX_NODE_SIZE = 100;

interface IDocNode {
  orderKey: string;
  value: string;
  left: IDocNode | null;
  right: IDocNode | null;
  size: number;
  isFull: boolean;
}

class DocNode implements IDocNode {
  orderKey: string;
  value: string;
  left: IDocNode | null;
  right: IDocNode | null;
  size: number;
  isFull: boolean;

  constructor(orderKey: string, value: string) {
    this.orderKey = orderKey;
    this.value = value;
    this.left = null;
    this.right = null;
    this.size = value.length;
    this.isFull = value.length >= MAX_NODE_SIZE;
  }
}

export class DocTree {
  root: IDocNode | null = null;

  private updateMetadata(node: IDocNode) {
    node.size =
      node.value.length + (node.left?.size ?? 0) + (node.right?.size ?? 0);

    node.isFull = node.value.length >= MAX_NODE_SIZE;
  }

  insert(orderKey: string, value: string) {
    this.root = this.insertNode(this.root, new DocNode(orderKey, value));
  }

  private insertNode(root: IDocNode | null, newNode: IDocNode): IDocNode {
    if (!root) {
      return newNode;
    }

    if (newNode.orderKey < root.orderKey) {
      root.left = this.insertNode(root.left, newNode);
    } else {
      root.right = this.insertNode(root.right, newNode);
    }

    this.updateMetadata(root);

    return root;
  }

  appendValue(orderKey: string, value: string) {
    this.root = this.appendNodeValue(this.root, orderKey, value);
  }

  private appendNodeValue(
    root: IDocNode | null,
    orderKey: string,
    value: string,
  ): IDocNode {
    if (!root) {
      throw new Error(`Node ${orderKey} does not exist`);
    }

    if (orderKey < root.orderKey) {
      root.left = this.appendNodeValue(root.left, orderKey, value);
    } else if (orderKey > root.orderKey) {
      root.right = this.appendNodeValue(root.right, orderKey, value);
    } else {
      if (root.value.length + value.length > MAX_NODE_SIZE) {
        throw new Error(`Node ${orderKey} is full`);
      }

      root.value += value;
    }

    this.updateMetadata(root);

    return root;
  }

  delete(orderKey: string) {
    this.root = this.deleteNode(this.root, orderKey);
  }

  private deleteNode(root: IDocNode | null, orderKey: string): IDocNode | null {
    if (!root) {
      return null;
    }

    if (orderKey < root.orderKey) {
      root.left = this.deleteNode(root.left, orderKey);
    } else if (orderKey > root.orderKey) {
      root.right = this.deleteNode(root.right, orderKey);
    } else {
      if (!root.left) return root.right;
      if (!root.right) return root.left;

      let successor = root.right;

      while (successor.left) {
        successor = successor.left;
      }

      root.orderKey = successor.orderKey;
      root.value = successor.value;

      root.right = this.deleteNode(root.right, successor.orderKey);
    }

    this.updateMetadata(root);

    return root;
  }

  nodeAtPos(pos: number, node: IDocNode | null = this.root): IDocNode | null {
    if (!node) {
      return null;
    }

    const leftSize = node.left?.size ?? 0;
    const nodeLength = node.value.length;

    if (pos < leftSize) {
      return this.nodeAtPos(pos, node.left);
    }

    if (pos < leftSize + nodeLength) {
      return node;
    }

    return this.nodeAtPos(pos - leftSize - nodeLength, node.right);
  }

  inOrder() {
    const result: IDocNode[] = [];

    const traverse = (node: IDocNode | null) => {
      if (!node) return;

      traverse(node.left);
      result.push(node);
      traverse(node.right);
    };

    traverse(this.root);

    return result;
  }
}
