import { WritableSignal } from '@angular/core';

import {
  SpaceEditorLayout,
  SpaceEditorMember,
  SpaceEditorWindow,
} from './editors/types.js';
import { SpacePosition, SpaceTreeNode } from './trees/types.js';

export * from './editors/types.js';
export * from './trees/types.js';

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
export interface TreeDropTarget {
  type: 'tree';
  node?: SpaceTreeNode;
  position: SpacePosition;
}

export interface LayoutDropTarget {
  type: 'layout';
  layout: SpaceEditorLayout;
  window?: SpaceEditorWindow;
  position: SpacePosition;
}

/**
 * 窗口的上标签
 */
export interface WindowDropTarget {
  type: 'window';
  window: SpaceEditorWindow;
  member?: SpaceEditorMember | null;
  position: SpacePosition;
}

export type SpaceDragSource = TreeDragSource | EditorDragSource;
export type SpaceDropTarget =
  TreeDropTarget | LayoutDropTarget | WindowDropTarget;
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
