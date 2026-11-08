export const MAX_NODE_SIZE = 500;

export interface RemoteCursor {
  orderKey: string;
  index: number;
  color: string;
}

export interface NodeCursor {
  id: string;
  index: number;
  isLocal: boolean;
  color?: string;
}

export const LOCAL_CURSOR_ID = "local";

interface IEditorNode {
  orderKey: string;
  value: string;
  left: IEditorNode | null;
  right: IEditorNode | null;
  parent: IEditorNode | null;
  size: number;
  height: number;
  isFull: boolean;
}

class EditorNode implements IEditorNode {
  orderKey: string;
  value: string;
  left: IEditorNode | null;
  right: IEditorNode | null;
  parent: IEditorNode | null;
  size: number;
  height: number;
  isFull: boolean;

  constructor(orderKey: string, value: string) {
    this.orderKey = orderKey;
    this.value = value;
    this.left = null;
    this.right = null;
    this.parent = null;
    this.size = value.length;
    this.height = 1;
    this.isFull = value.length >= MAX_NODE_SIZE;
  }
}

export class EditorStore {
  root: IEditorNode | null = null;

  private listeners: Record<string, (() => void)[]> = {};

  focusedNodeOrderKey: string | null = null;
  focusedAt: number = -1;

  remoteCursors = new Map<string, RemoteCursor>();

  private localFocusListeners = new Set<() => void>();

  onLocalFocusChange(listener: () => void) {
    this.localFocusListeners.add(listener);
    return () => {
      this.localFocusListeners.delete(listener);
    };
  }

  getSnapshot(orderKeys: string[]): string {
    const docs: Record<
      string,
      {
        value: string,
        size: number,
        isFull: boolean,
        orderKey: string,
        focusedAt: number,
        focusedNodeOrderKey: string | null,
        cursors: NodeCursor[]
      }> = {};

    for (let i = 0; i < orderKeys.length; i++) {
      const node = this.nodeAtOrderKey(orderKeys[i]);
      if (!node) break
      docs[orderKeys[i]] = {
        value: node.value,
        size: node.size,
        isFull: node.isFull,
        orderKey: node.orderKey,
        focusedAt: this.focusedAt,
        focusedNodeOrderKey: this.focusedNodeOrderKey,
        cursors: this.cursorsInNode(orderKeys[i]),
      };
    }

    return JSON.stringify(docs);
  }

  subscribe(listener: () => void, orderKeys: string[]) {
    for (let i = 0; i < orderKeys.length; i++) {
      if (!this.listeners[orderKeys[i]]) {
        this.listeners[orderKeys[i]] = [];
      }
      this.listeners[orderKeys[i]].push(listener);
    }

    return () => {
      for (let i = 0; i < orderKeys.length; i++) {
        this.listeners[orderKeys[i]] = this.listeners[orderKeys[i]].filter(
          (l: any) => l !== listener
        );
      }
    };
  }

  updateFocus(focusedNodeOrderKey: string, focusedAt: number) {
    const prevFocusedNodeOrderKey = this.focusedNodeOrderKey;
    this.focusedNodeOrderKey = focusedNodeOrderKey;
    this.focusedAt = focusedAt;
    this.listeners[focusedNodeOrderKey]?.forEach((listener) => {
      listener();
    });
    if (prevFocusedNodeOrderKey) {
      this.listeners[prevFocusedNodeOrderKey]?.forEach((listener) => {
        listener();
      });
    }
    this.localFocusListeners.forEach((listener) => listener());
  }

  // Every caret inside one node: this user's (if it's here) plus everyone else's.
  private cursorsInNode(orderKey: string): NodeCursor[] {
    const cursors: NodeCursor[] = [];
    if (this.focusedNodeOrderKey === orderKey) {
      cursors.push({ id: LOCAL_CURSOR_ID, index: this.focusedAt, isLocal: true });
    }
    for (const [id, cursor] of this.remoteCursors) {
      if (cursor.orderKey !== orderKey) continue;
      cursors.push({ id, index: cursor.index, isLocal: false, color: cursor.color });
    }
    return cursors;
  }

  updateRemoteCursor(clientId: string, cursor: RemoteCursor | null) {
    const prev = this.remoteCursors.get(clientId);
    if (cursor) this.remoteCursors.set(clientId, cursor);
    else this.remoteCursors.delete(clientId);

    const affected = new Set<string>();
    if (prev) affected.add(prev.orderKey);
    if (cursor) affected.add(cursor.orderKey);
    for (const key of affected) {
      this.listeners[key]?.forEach((listener) => listener());
    }
  }

  clearRemoteCursors() {
    const affected = new Set([...this.remoteCursors.values()].map((cursor) => cursor.orderKey));
    this.remoteCursors.clear();
    for (const key of affected) {
      this.listeners[key]?.forEach((listener) => listener());
    }
  }

  private updateMetadata(node: IEditorNode) {
    node.size =
      node.value.length + (node.left?.size ?? 0) + (node.right?.size ?? 0);
    node.height = 1 + Math.max(this.height(node.left), this.height(node.right));
    node.isFull = node.value.length >= MAX_NODE_SIZE;
  }

  private height(node: IEditorNode | null): number {
    return node?.height ?? 0;
  }

  private balanceFactor(node: IEditorNode): number {
    return this.height(node.left) - this.height(node.right);
  }

  private rotateRight(y: IEditorNode): IEditorNode {
    const x = y.left!;
    this.setLeft(y, x.right);
    this.setRight(x, y);
    x.parent = null;
    this.updateMetadata(y);
    this.updateMetadata(x);
    return x;
  }

  private rotateLeft(x: IEditorNode): IEditorNode {
    const y = x.right!;
    this.setRight(x, y.left);
    this.setLeft(y, x);
    y.parent = null;
    this.updateMetadata(x);
    this.updateMetadata(y);
    return y;
  }

  private rebalance(node: IEditorNode): IEditorNode {
    this.updateMetadata(node);
    const balance = this.balanceFactor(node);

    if (balance > 1) {
      const left = node.left!;
      if (this.balanceFactor(left) < 0) {
        this.setLeft(node, this.rotateLeft(left));
      }
      return this.rotateRight(node);
    }

    if (balance < -1) {
      const right = node.right!;
      if (this.balanceFactor(right) > 0) {
        this.setRight(node, this.rotateRight(right));
      }
      return this.rotateLeft(node);
    }

    return node;
  }

  private setLeft(parent: IEditorNode, child: IEditorNode | null) {
    parent.left = child;
    if (child) {
      child.parent = parent;
    }
  }

  private setRight(parent: IEditorNode, child: IEditorNode | null) {
    parent.right = child;
    if (child) {
      child.parent = parent;
    }
  }

  insert(orderKey: string, value: string) {
    this.root = this.insertNode(this.root, new EditorNode(orderKey, value));
    if (this.root) {
      this.root.parent = null;
    }
    this.listeners[orderKey]?.forEach((listener) => {
      listener();
    });
  }

  private insertNode(root: IEditorNode | null, newNode: IEditorNode): IEditorNode {
    if (!root) {
      return newNode;
    }

    if (newNode.orderKey < root.orderKey) {
      this.setLeft(root, this.insertNode(root.left, newNode));
    } else {
      this.setRight(root, this.insertNode(root.right, newNode));
    }

    return this.rebalance(root);
  }

  appendValue(orderKey: string, value: string) {
    this.root = this.appendNodeValue(this.root, orderKey, value);
    if (this.root) {
      this.root.parent = null;
    }
  }

  private appendNodeValue(
    root: IEditorNode | null,
    orderKey: string,
    value: string,
  ): IEditorNode {
    if (!root) {
      throw new Error(`Node ${orderKey} does not exist`);
    }

    if (orderKey < root.orderKey) {
      this.setLeft(root, this.appendNodeValue(root.left, orderKey, value));
    } else if (orderKey > root.orderKey) {
      this.setRight(root, this.appendNodeValue(root.right, orderKey, value));
    } else {
      if (root.value.length + value.length > MAX_NODE_SIZE) {
        throw new Error(`Node ${orderKey} is full`);
      }
      root.value += value;
      this.listeners[orderKey]?.forEach((listener) => {
        listener();
      });
    }

    this.updateMetadata(root);

    return root;
  }

  updateValue(orderKey: string, value: string) {
    this.root = this.updateNodeValue(this.root, orderKey, value);
    if (this.root) {
      this.root.parent = null;
    }
    if (value.length === 0) {
      const prevNode = this.prev(orderKey);
      this.delete(orderKey);
      this.updateFocus(prevNode?.orderKey ?? "B0001", prevNode?.value.length ?? 0);
    }
  }

  private updateNodeValue(
    root: IEditorNode | null,
    orderKey: string,
    value: string,
  ): IEditorNode {
    if (!root) {
      throw new Error(`Node ${orderKey} does not exist`);
    }

    if (orderKey < root.orderKey) {
      this.setLeft(root, this.updateNodeValue(root.left, orderKey, value));
    } else if (orderKey > root.orderKey) {
      this.setRight(root, this.updateNodeValue(root.right, orderKey, value));
    } else {
      root.value = value;
      this.listeners[orderKey]?.forEach((listener) => {
        listener();
      });
    }

    this.updateMetadata(root);

    return root;
  }

  delete(orderKey: string) {
    this.root = this.deleteNode(this.root, orderKey);
    if (this.root) {
      this.root.parent = null;
    }
  }

  private deleteNode(root: IEditorNode | null, orderKey: string): IEditorNode | null {
    if (!root) {
      return null;
    }

    if (orderKey < root.orderKey) {
      this.setLeft(root, this.deleteNode(root.left, orderKey));
    } else if (orderKey > root.orderKey) {
      this.setRight(root, this.deleteNode(root.right, orderKey));
    } else {
      if (!root.left) return root.right;
      if (!root.right) return root.left;

      let successor = root.right;

      while (successor.left) {
        successor = successor.left;
      }

      root.orderKey = successor.orderKey;
      root.value = successor.value;

      this.setRight(root, this.deleteNode(root.right, successor.orderKey));

      this.listeners[root.orderKey]?.forEach((listener) => {
        listener();
      });
    }

    return this.rebalance(root);
  }

  nodeAtPos(pos: number, node: IEditorNode | null = this.root): IEditorNode | null {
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

  nodeAtOrderKey(orderKey: string, node: IEditorNode | null = this.root): IEditorNode | null {
    if (!node) {
      return null;
    }

    if (orderKey === node.orderKey) {
      return node;
    }

    if (orderKey < node.orderKey) {
      return this.nodeAtOrderKey(orderKey, node.left);
    }

    return this.nodeAtOrderKey(orderKey, node.right);
  }

  private leftmost(node: IEditorNode): IEditorNode {
    while (node.left) {
      node = node.left;
    }

    return node;
  }

  next(nodeOrOrderKey: IEditorNode | string | null): IEditorNode | null {
    if (!nodeOrOrderKey) return null;

    let node: IEditorNode | null = null;
    if (typeof nodeOrOrderKey === "string") {
      node = this.nodeAtOrderKey(nodeOrOrderKey);
    } else {
      node = nodeOrOrderKey;
    }

    if (!node) return null;

    if (node.right) {
      return this.leftmost(node.right);
    }

    let current = node;
    let parent = current.parent;

    while (parent && current === parent.right) {
      current = parent;
      parent = parent.parent;
    }

    return parent;
  }

  private rightmost(node: IEditorNode): IEditorNode {
    while (node.right) {
      node = node.right;
    }

    return node;
  }

  prev(nodeOrOrderKey: IEditorNode | string | null): IEditorNode | null {
    if (!nodeOrOrderKey) return null;

    let node: IEditorNode | null = null;
    if (typeof nodeOrOrderKey === "string") {
      node = this.nodeAtOrderKey(nodeOrOrderKey);
    } else {
      node = nodeOrOrderKey;
    }

    if (!node) return null;

    if (node.left) {
      return this.rightmost(node.left);
    }

    let current = node;
    let parent = current.parent;

    while (parent && current === parent.left) {
      current = parent;
      parent = parent.parent;
    }

    return parent;
  }

  clear() {
    this.root = null;
    this.focusedNodeOrderKey = "";
    this.focusedAt = 0;
    this.remoteCursors.clear();
    this.listeners = {};
  }
}

export const editorStore = new EditorStore()

if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  (window as unknown as { editorStore: EditorStore }).editorStore = editorStore
}