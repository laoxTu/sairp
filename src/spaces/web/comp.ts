import {
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';

import { ComponentBase } from '@/generals/web/components.js';

import { SpaceEditorLayoutComponent } from './editors/layout.js';
import {
  SpaceDirection,
  SpaceEditorLayout,
  SpaceEditorMember,
} from './editors/types.js';
import { SPACE_CONTEXT_SERVICE } from './service.js';
import { SpaceTreeFolderComponent } from './trees/folder.js';
import { selectTreeNode } from './trees/node.js';
import { SpaceTreeMember, SpaceTreeNode } from './trees/types.js';

@Component({
  selector: 'space',
  templateUrl: `./comp.html`,
  imports: [
    SpaceTreeFolderComponent,
    SpaceEditorLayoutComponent,
    ContextMenuModule,
  ],
})
export class SpaceComponent extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);

  readonly contextMenu = viewChild<ContextMenu>('contextmenu');
  readonly dragPreview = viewChild<ElementRef<HTMLElement>>('dragPreview');
  readonly dragPreviewText = signal('');

  private menuItems: MenuItem[] = [];
  constructor() {
    super();
    this.service.elements = () => ({
      triggerDrag: (event, text) => {
        if (!event.dataTransfer || !text) return;
        this.dragPreviewText.set(text);
        const element = this.dragPreview()?.nativeElement;
        if (element) {
          event.dataTransfer!.setDragImage(element, 0, 0);
        }
        this.dragPreviewText.set('');
      },
      triggerMenu: (event, menuItems) => {
        this.contextMenu()?.show(event);
        this.menuItems = menuItems;
      },
    });
  }

  async onKeyDown(event: KeyboardEvent) {
    const shortcuts = this.service.shortcuts.filter(
      (s) =>
        (event.ctrlKey === s.ctrl || event.metaKey === s.ctrl) &&
        event.altKey === s.alt &&
        event.shiftKey === s.shift &&
        event.key.toLocaleLowerCase() === s.key,
    );
    for (const shortcut of shortcuts) {
      if (await shortcut.invoke()) return;
    }
  }

  onDragLeave(event: DragEvent) {
    this.service.dragSession()?.target.set(null);
  }

  async onDrop(event: DragEvent) {
    const session = this.service.dragSession();
    if (!session) return;
    event.preventDefault();

    const source = session.source;
    const target = session.target();
    if (!target) return;

    switch (target.type) {
      case 'tree':
        const { node, position } = target;
        // 获取需要放置的文件夹
        const folder =
          node instanceof SpaceTreeMember || position !== null
            ? node.folder
            : node;
        const [move, items] =
          source.type === 'tree'
            ? [true, source.nodes]
            : [false, source.members.map((u) => u.node)];
        await this.service.onTreeClipApply(folder, items, move);
        break;
      case 'editor':
        const {
          window,
          member,
          position: { x, y },
        } = target;

        const createMembers = async (nodes: SpaceTreeNode[]) => {
          return await Promise.all(
            nodes
              .filter((u) => u instanceof SpaceTreeMember)
              .map((u) => this.service.createEditorMember(u)),
          );
        };
        const i = (member: SpaceEditorMember) => {
          return window.members.findIndex((u) => u === member);
        };
        if (member) {
          // 拖动到tab上
          const index = x < 0.5 ? i(member) : i(member) + 1;
          switch (source.type) {
            case 'tree':
              window.insert(await createMembers(source.nodes), index);
              break;
            case 'editor':
              source.window.move(window, source.members, index);
              break;
          }
        } else {
          const inRect = () => {
            return x < 0.9 && x > 0.1 && y < 0.9 && y > 0.1;
          };

          const applyWindow = (members: SpaceEditorMember[]) => {
            const layout = window.layout;
            if (!layout) return;
            const result = this.service.createWindow(members);
            const position = layout.items.findIndex((u) => u === window);
            const direction: SpaceDirection =
              x <= 0.1 || x >= 0.9 ? 'horizontal' : 'vertical';
            const before = direction === 'horizontal' ? x <= 0.1 : y <= 0.1;

            if (layout.direction === direction) {
              const index = before ? position : position + 1;
              layout.insert(result, index);
            } else {
              const next = new SpaceEditorLayout(
                direction === 'horizontal' ? 'vertical' : 'horizontal',
              );
              layout.insert(next, position);
              next.insert(window, 0);
              next.insert(result, before ? 0 : 1);
            }
          };
          switch (source.type) {
            case 'tree':
              const members = await createMembers(source.nodes);
              if (inRect()) {
                window.insert(members, i(window.member) + 1);
              } else {
                applyWindow(members);
              }
              break;

            case 'editor':
              if (inRect()) {
                source.window.move(
                  window,
                  source.members,
                  i(window.member) + 1,
                );
              } else {
                applyWindow(source.members);
              }
              break;
          }
        }
        break;
    }
  }

  onRootDragOver(event: DragEvent) {
    const node = this.service.folder();
    if (!node) return;
    void this.service.setDropTarget(event, {
      type: 'tree',
      node,
    });
  }

  onRootClick(event: MouseEvent) {
    const node = this.service.folder();
    if (!node) return;
    this.service.treeSession.set({
      current: node,
      actives: new Set([node]),
      name: false,
    });
  }

  onRootContextMenu(event: PointerEvent) {
    const node = this.service.folder();
    if (!node) return;
    selectTreeNode(this.service, node);
    const menuItems: MenuItem[] = [];
    this.service.generateTreeMenu(menuItems);
    this.service.elements?.().triggerMenu(event, menuItems);
  }
}
