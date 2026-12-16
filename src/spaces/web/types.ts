import { WritableSignal } from '@angular/core';

import { SpaceEditorMember, SpaceEditorWindow } from './editors/types.js';
import { SpaceTreeNode } from './trees/types.js';

export * from './editors/types.js';
export * from './trees/types.js';

export interface SpacePosition {
  x: number;
  y: number;
}

export interface SpaceTreeSession {
  // 是否重命名节点
  name: boolean;
  // 最后选中的节点
  current: SpaceTreeNode | null;
  // 当前激活的节点
  actives: Set<SpaceTreeNode>;
}
export interface SpaceEditorSession {
  // 是否重命名节点
  window: SpaceEditorWindow | null;
}

/**
 * 剪切板相关状态
 */
export interface SpaceClipSession {
  nodes: Set<SpaceTreeNode>;
  isCut: boolean;
}

export interface TreeDragSource {
  type: 'tree';
  nodes: SpaceTreeNode[];
}

export interface EditorDragSource {
  type: 'editor';
  window: SpaceEditorWindow;
  members: SpaceEditorMember[];
}
export interface TreeDropItem {
  type: 'tree';
  node: SpaceTreeNode;
}

export interface EditorDropItem {
  type: 'editor';
  window: SpaceEditorWindow;
  member?: SpaceEditorMember;
}

export type SpaceDragSource = TreeDragSource | EditorDragSource;
export type SpaceDropItem = TreeDropItem | EditorDropItem;
export type SpaceDropTarget = SpaceDropItem & { position: SpacePosition };
/**
 * 拖拽相关状态
 */
export interface SpaceDragSession {
  // 拖拽的元素
  source: SpaceDragSource;
  // 悬浮目标
  target: WritableSignal<SpaceDropTarget | null>;
}

// 快捷键
export interface Shortcut {
  shift: boolean;
  ctrl: boolean;
  alt: boolean;
  key: string;
  invoke: () => Promise<boolean> | boolean;
}
