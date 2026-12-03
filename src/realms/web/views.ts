export type EditState = 'create' | 'update' | 'delete';

export class ItemNode {
  readonly path: string;
  constructor(
    public readonly name: string,
    public readonly node?: ItemNode,
  ) {
    this.path = node ? `${node.path}/${name}` : name;
  }
  hide = false;
  nodes = new Map<string, ItemNode>();
  items = new Map<string, ItemView>();
}

export class ItemView {
  // 标记该项状态
  state?: EditState;
  readonly path: string;
  protected _content?: Promise<any>;
  constructor(
    public readonly name: string,
    public readonly node: ItemNode,
    public accessor: () => Promise<any>,
  ) {
    this.path = `${node.path}/${name}`;
  }

  get content(): Promise<any> {
    return (this._content ??= this.accessor().catch((error) => {
      this._content = undefined;
      throw error;
    }));
  }

  invalidate() {
    this._content = undefined;
  }
}

export interface WorkspaceChanges {
  deletes: ItemView[];
  creates: ItemView[];
  updates: ItemView[];
}

export class Workspace {
  root = new ItemNode('');

  deleteNode(node: ItemNode) {
    if (node.hide) return;
    for (const sub of node.items.values()) {
      this.deleteView(sub);
    }
    for (const sub of node.nodes.values()) {
      this.deleteNode(sub);
    }
    node.hide = true;
  }

  deleteView(node: ItemView) {
    if (node.state === 'delete') return;
    if (node.state === 'create') {
      node.node.items.delete(node.name);
    } else {
      node.state = 'delete';
    }
  }

  createNode(path: ItemNode, name: string) {
    let item = path.nodes.get(name);
    if (item) {
      item.hide = false;
    } else {
      item = new ItemNode(name, path);
      path.nodes.set(name, item);
    }
    return item;
  }

  createView(path: ItemNode, name: string, accessor: () => Promise<any>) {
    const origin = path.items.get(name);
    const target = new ItemView(name, path, accessor);
    target.state = !origin || origin.state === 'create' ? 'create' : 'update';
    path.items.set(name, target);
    // 检查在外部检查，这里如果是创建或更新状态，不报错
  }

  updateView(view: ItemView) {
    if (view.state !== 'create') view.state = 'update';
  }

  copyNode(node: ItemNode, path: ItemNode, name: string) {
    if ((node.node === path && name === node.name) || node.hide) return;
    const item = this.createNode(path, name);
    for (const sub of node.items.values()) {
      this.copyView(sub, item, sub.name);
    }
    for (const sub of node.nodes.values()) {
      this.copyNode(sub, item, sub.name);
    }
    item.hide = false;
  }

  copyView(node: ItemView, path: ItemNode, name: string) {
    if ((node.node === path && name === node.name) || node.state === 'delete')
      return;
    this.createView(path, name, async () =>
      structuredClone(await node.content),
    );
  }

  moveNode(node: ItemNode, path: ItemNode, name: string) {
    if (node.node === path && name === node.name) return;
    this.copyNode(node, path, name);
    this.deleteNode(node);
  }

  moveView(node: ItemView, path: ItemNode, name: string) {
    if (node.node === path && name === node.name) return;
    this.copyView(node, path, name);
    this.deleteView(node);
  }

  solveChanges() {
    const res: WorkspaceChanges = {
      deletes: [],
      creates: [],
      updates: [],
    };
    collect(this.root);
    return res;

    function collect(node: ItemNode) {
      for (const item of node.items.values()) {
        switch (item.state) {
          case 'create':
            res.creates.push(item);
            break;
          case 'update':
            res.updates.push(item);
            break;
          case 'delete':
            res.deletes.push(item);
            break;
        }
      }
      for (const item of node.nodes.values()) {
        collect(item);
      }
    }
  }

  clearChanges() {
    collect(this.root);
    function collect(node: ItemNode) {
      for (const item of node.items.values()) {
        switch (item.state) {
          case 'create':
          case 'update':
            item.state = undefined;
            break;
          case 'delete':
            node.items.delete(item.name);
            break;
        }
      }
      for (const item of node.nodes.values()) {
        if (item.hide) node.nodes.delete(item.name);
        else collect(item);
      }
    }
  }
}
