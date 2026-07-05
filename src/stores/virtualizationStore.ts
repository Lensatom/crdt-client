class VirtualizationStore {
  private orderKeys: string[] = [];
  private listeners = new Set<() => void>();

  subscribe = (listener: () => void): () => void => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): string[] => {
    return this.orderKeys;
  };

  add = (orderKey: string): void => {
    if (this.orderKeys.includes(orderKey)) {
      return;
    }
    const newKeys = [...this.orderKeys];
    const index = newKeys.findIndex((key) => key > orderKey);
    if (index === -1) {
      newKeys.push(orderKey);
    } else {
      newKeys.splice(index, 0, orderKey);
    }
    this.orderKeys = newKeys;
    this.notify();
  };

  remove = (orderKey: string): void => {
    const index = this.orderKeys.indexOf(orderKey);
    if (index === -1) {
      return;
    }
    const newKeys = [...this.orderKeys];
    newKeys.splice(index, 1);
    this.orderKeys = newKeys;
    this.notify();
  };

  private notify() {
    this.listeners.forEach((listener) => listener());
  }
}

export const virtualizationStore = new VirtualizationStore();
